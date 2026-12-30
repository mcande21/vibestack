import { describe, expect, it } from "vitest";
import { runGuidesCheck } from "../../src/guides/commands.js";
import { guideProblems, workingDirectories } from "../../src/guides/rules.js";
import { capture } from "../helpers.js";

const GUIDE = `# Guide

## What this directory is for

It holds \`src/lib/a.ts\` and \`src/lib/*.ts\`. Load the skill \`plumb-conventions\`.

## Layout

See [the list](../../docs/decisions/README.md). Not a path: \`client.ts\`, \`@/lib\`, \`npm test\`.

## Conventions

None.

## Testing here

By hand.
`;
const RECORD = "docs/decisions/0001-the-stack.md";
const APP: Record<string, string> = {
  "AGENTS.md": "Read `docs/conventions.md` and the list in `docs/decisions/`.\n",
  "docs/AGENTS.md": GUIDE.replaceAll("../../docs/", "./"),
  "docs/conventions.md": "",
  "docs/decisions/README.md": "- [0001](0001-the-stack.md)\n",
  [RECORD]: "",
  ".agents/skills/plumb-conventions/SKILL.md": "",
  "src/AGENTS.md": GUIDE.replaceAll("../../docs/", "../docs/"),
  "src/lib/AGENTS.md": GUIDE,
  "src/lib/a.ts": "",
};

function app(changed: Record<string, string | undefined> = {}) {
  const all: Record<string, string | undefined> = { ...APP, ...changed };
  const files = Object.keys(all).filter((path) => all[path] !== undefined);
  return { files, read: async (path: string) => all[path] };
}
const problems = async (changed?: Record<string, string | undefined>) =>
  (await guideProblems(app(changed))).map(({ problem }) => problem);

describe("the guides check", () => {
  it("passes an app whose guides are in order", async () => {
    expect(await problems()).toEqual([]);
  });

  it("asks for a guide in every feature, and only in directories that are there", async () => {
    expect(
      workingDirectories(["src/a.ts", "src/features/.gitkeep", "src/features/pay/a.ts"]),
    ).toEqual(["src", "src/features/pay"]);
    expect(await problems({ "src/features/pay/a.ts": "" })).toEqual([
      "The folder src/features/pay has no guide.",
    ]);
  });

  it("finds a section that is missing or out of order", async () => {
    expect(await problems({ "src/lib/AGENTS.md": GUIDE.replace("## Layout", "## Files") })).toEqual(
      ['src/lib/AGENTS.md has no section "## Layout".'],
    );
    const swapped = GUIDE.replace("## Layout", "## X")
      .replace("## Conventions", "## Layout")
      .replace("## X", "## Conventions");
    expect(await problems({ "src/lib/AGENTS.md": swapped })).toEqual([
      expect.stringContaining("out of order"),
    ]);
  });

  it("finds a path, a link and a skill that are not there", async () => {
    const guide = `${GUIDE}\nSee \`src/lib/gone.ts\`, [this](./no.md) and the skill \`plumb-gone\`.\n`;
    expect(await problems({ "src/lib/AGENTS.md": guide })).toEqual([
      "src/lib/AGENTS.md names src/lib/gone.ts, which does not exist.",
      "src/lib/AGENTS.md names ./no.md, which does not exist.",
      "src/lib/AGENTS.md names the skill plumb-gone, which is not in .agents/skills.",
    ]);
  });

  it("holds the length of a guide", async () => {
    expect(await problems({ "src/lib/AGENTS.md": GUIDE + "a\n".repeat(150) })).toEqual([
      expect.stringContaining("must stay under 150"),
    ]);
    expect(await problems({ "AGENTS.md": APP["AGENTS.md"] + "a\n".repeat(200) })).toEqual([
      expect.stringContaining("must stay under 200"),
    ]);
  });

  it("holds the root guide to naming the conventions and the records", async () => {
    expect(await problems({ "AGENTS.md": "# Guide\n" })).toHaveLength(2);
    expect(await problems({ "AGENTS.md": undefined })).toHaveLength(1);
  });

  it("finds a record that is not in the list, a line with no record, and no list at all", async () => {
    expect(await problems({ "docs/decisions/0002-b.md": "" })).toEqual([
      "The record docs/decisions/0002-b.md is not in the list in docs/decisions/README.md.",
    ]);
    expect(await problems({ [RECORD]: undefined })).toEqual([
      "docs/decisions/README.md names 0001-the-stack.md, which does not exist.",
    ]);
    expect(await problems({ "docs/decisions/README.md": undefined })).toContain(
      "There is no docs/decisions/README.md, the list of the app's decision records.",
    );
  });
});

it("prints each problem with its fix, and gives the same as data", async () => {
  const { io, err } = capture();
  const result = await runGuidesCheck([], io, async () => app({ "src/features/pay/a.ts": "" }));
  expect(result).toMatchObject({
    status: "failed",
    code: "guides",
    problems: [
      { path: "src/features/pay/AGENTS.md", problem: "The folder src/features/pay has no guide." },
    ],
  });
  expect(err[0]).toContain("Then run: plumbwell guides check");
  expect(await runGuidesCheck([], io, async () => app())).toMatchObject({ status: "ok" });
  expect(await runGuidesCheck(["--x"], io, async () => app())).toMatchObject({
    code: "unknown_option",
  });
});
