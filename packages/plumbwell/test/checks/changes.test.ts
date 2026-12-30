import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { accessSectionFault, findChangeFaults } from "../../src/checks/changes.js";
import { appOf } from "./fixtures.js";

const PROPOSAL =
  "# Notes\n\n## Who can see and change the data\n\nOnly you see your notes.\n\n## Impact\n";
const OPEN = { "openspec/changes/add-notes/proposal.md": PROPOSAL };
const CODE = { "src/app/page.tsx": "", "src/lib/a.ts": "" };

const faults = async (files: Record<string, string>, given = {}) =>
  (await findChangeFaults(appOf(files, given))).map(({ what }) => what);

describe("code changed with no change open", () => {
  it("fails, and names the way forward", async () => {
    const failures = await findChangeFaults(appOf(CODE, { changed: ["src/lib/a.ts"] }));
    expect(failures).toHaveLength(1);
    expect(failures[0]).toMatchObject({
      rule: "work-change-first",
      where: { path: "src/lib/a.ts" },
      fix: expect.stringContaining("--small-fix"),
    });
  });

  it("passes with a change open, or archived in the same commit", async () => {
    expect(await faults({ ...CODE, ...OPEN }, { changed: ["src/lib/a.ts"] })).toEqual([]);
    const archived = "openspec/changes/archive/2026-12-01-add-notes/proposal.md";
    expect(
      await faults({ ...CODE, [archived]: "" }, { changed: ["src/lib/a.ts", archived] }),
    ).toEqual([]);
    expect(await faults({ ...CODE, [archived]: "" }, { changed: ["src/lib/a.ts"] })).toHaveLength(
      1,
    );
  });

  it("is about the app's behaviour, not its documents", async () => {
    expect(
      await faults(CODE, { changed: ["README.md", "src/AGENTS.md", "src/types/.gitkeep"] }),
    ).toEqual([]);
  });
});

describe("the short path", () => {
  const small = (changed: string[], tracked = changed) =>
    faults(CODE, { changed, tracked: new Set(tracked), smallFix: true });

  it("lets a small fix through", async () => {
    expect(await small(["src/lib/a.ts"])).toEqual([]);
  });

  it("does not let through what is not small", async () => {
    expect(await small(["supabase/migrations/1_a.sql"])).toEqual([
      expect.stringContaining("changes the database"),
    ]);
    expect(await small(["src/app/new/page.tsx"], [])).toEqual([
      expect.stringContaining("is a new screen"),
    ]);
    expect(await small([1, 2, 3, 4, 5, 6].map((n) => `src/lib/${n}.ts`))).toEqual([
      expect.stringContaining("touches 6 files"),
    ]);
  });
});

describe("the access section of an open change", () => {
  it("must be there and be filled in", async () => {
    expect(accessSectionFault(PROPOSAL)).toBeUndefined();
    expect(accessSectionFault("# Notes\n")).toContain("has no section");
    expect(
      accessSectionFault("## Who can see and change the data\n\n<!-- a -->\n\n## Next\n"),
    ).toContain("has nothing");
    const [what] = await faults({ "openspec/changes/add-notes/proposal.md": "# Notes" });
    expect(what).toContain('The proposal of "add-notes" has no section');
  });

  it("is not filled in by the template's own words", () => {
    const template = new URL(
      "../../../../templates/default/openspec/templates/proposal.md",
      import.meta.url,
    );
    expect(accessSectionFault(readFileSync(template, "utf8"))).toBeDefined();
  });
});
