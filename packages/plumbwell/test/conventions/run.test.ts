import { describe, expect, it } from "vitest";
import { run } from "../../src/cli.js";
import type { Command } from "../../src/commands/registry.js";
import { COMMANDS } from "../../src/commands/registry.js";
import {
  BASE_RULES_DIR,
  INDEX_PATH,
  ROOT_GUIDE,
  referencePath,
} from "../../src/conventions/plan.js";
import { runConventionsBuild } from "../../src/conventions/run.js";
import { capture } from "../helpers.js";
import { basePath, guideText, memoryFiles, ruleText, smallApp } from "./fixtures.js";

const io = () => capture().io;

describe("conventions build", () => {
  it("is in the registry", () => {
    expect(COMMANDS.map((command) => command.name)).toContain("conventions build");
  });

  it("writes the index, the guides and the references; a second run changes nothing", async () => {
    const app = memoryFiles(smallApp());
    const first = await runConventionsBuild([], io(), app.files);
    expect(first).toMatchObject({
      status: "ok",
      removed: [],
      rules: { always: 2, directory: 3, on_demand: 1 },
    });
    expect(first).toMatchObject({ written: app.written });
    expect(app.written).toHaveLength(10);
    expect(app.held.get(INDEX_PATH)).toContain("(`work-change-first`)");
    expect(app.held.get("supabase/AGENTS.md")).toContain("(`data-names`)");
    expect(app.held.get(referencePath("err-our-own"))).toContain("## Verify");

    const before = new Map(app.held);
    const second = await runConventionsBuild([], io(), app.files);
    expect(second).toMatchObject({ status: "ok", written: [], removed: [] });
    expect(second.say).toContain("Nothing was changed");
    expect(app.written).toHaveLength(10);
    expect(app.held).toEqual(before);
  });

  it("with --check writes nothing, names each stale file and says what to run", async () => {
    const app = memoryFiles(smallApp());
    const result = await runConventionsBuild(["--check"], io(), app.files);
    expect(result).toMatchObject({ status: "failed", code: "stale" });
    expect(result.say).toContain(`${INDEX_PATH} is not what the rule files give`);
    expect(result.say).toContain('Run "plumbwell conventions build"');
    expect(result.say).toContain("There are 9 more problems");
    expect(app.written).toEqual([]);

    await runConventionsBuild([], io(), app.files);
    expect(await runConventionsBuild(["--check"], io(), app.files)).toMatchObject({
      status: "ok",
      written: [],
    });

    app.held.set(
      basePath("data-names"),
      ruleText("data-names", { tier: "directory", scope: "supabase", summary: "Changed." }),
    );
    const stale = await runConventionsBuild(["--check"], io(), app.files);
    expect(stale).toMatchObject({
      status: "failed",
      code: "stale",
      problems: [{ path: "supabase/AGENTS.md" }, { path: referencePath("data-names") }],
    });
    expect(app.written).toHaveLength(10);
  });

  it("removes the reference of a rule that was deleted, and --check finds it first", async () => {
    const app = memoryFiles(smallApp());
    await runConventionsBuild([], io(), app.files);
    app.held.delete("conventions/err-our-own.md");
    expect(await runConventionsBuild(["--check"], io(), app.files)).toMatchObject({
      code: "stale",
      problems: [{ path: referencePath("err-our-own") }],
    });
    expect(await runConventionsBuild([], io(), app.files)).toMatchObject({
      status: "ok",
      written: [],
      removed: [referencePath("err-our-own")],
      rules: { on_demand: 0 },
    });
    expect(app.held.has(referencePath("err-our-own"))).toBe(false);
  });

  it("writes nothing when a rule's directory has no guide, and names the rule and the guide", async () => {
    const start = smallApp();
    delete start["src/app/AGENTS.md"];
    const app = memoryFiles(start);
    const result = await runConventionsBuild([], io(), app.files);
    expect(result).toMatchObject({ status: "failed", code: "no_guide" });
    expect(result.say).toContain("The rule ui-next-parts is for the directory src/app");
    expect(result.say).toContain("Create src/app/AGENTS.md");
    expect(app.written).toEqual([]);
  });

  it("writes nothing when a guide lost its marks, and says how to put them back", async () => {
    const app = memoryFiles({ ...smallApp(), "supabase/AGENTS.md": "# Guide\n" });
    const result = await runConventionsBuild([], io(), app.files);
    expect(result).toMatchObject({ status: "failed", code: "no_marks" });
    expect(result.say).toContain("supabase/AGENTS.md has no marked place");
    expect(app.written).toEqual([]);
  });

  it("writes nothing when a rule file is malformed", async () => {
    const app = memoryFiles({ ...smallApp(), [basePath("data-broken")]: "no fields\n" });
    const result = await runConventionsBuild([], io(), app.files);
    expect(result).toMatchObject({
      status: "failed",
      code: "bad_rule",
      problems: [{ path: basePath("data-broken") }],
    });
    expect(app.written).toEqual([]);
  });

  it("fails over budget, in a build and in a check, with both numbers", async () => {
    const start: Record<string, string> = { [ROOT_GUIDE]: guideText("the app") };
    for (let index = 0; index < 26; index += 1) {
      const id = `work-rule-${String(index).padStart(2, "0")}`;
      start[basePath(id)] = ruleText(id);
    }
    for (const args of [[], ["--check"]]) {
      const app = memoryFiles(start);
      const result = await runConventionsBuild(args, io(), app.files);
      expect(result).toMatchObject({ status: "failed", code: "over_budget" });
      expect(result.say).toContain("The always tier holds 26 rules and the limit is 25.");
      expect(app.written).toEqual([]);
    }
  });

  it("says where to run it when there are no rule files", async () => {
    const app = memoryFiles({ [ROOT_GUIDE]: guideText("the app") });
    const result = await runConventionsBuild([], io(), app.files);
    expect(result).toMatchObject({ status: "failed", code: "no_rules" });
    expect(result.say).toContain(BASE_RULES_DIR);
  });

  it("does not take a guide in the app's own rules folder for a rule", async () => {
    const app = memoryFiles({ ...smallApp(), "conventions/AGENTS.md": "# Guide\n" });
    expect(await runConventionsBuild([], io(), app.files)).toMatchObject({ status: "ok" });
  });

  it("lists several problems on standard error and keeps the result to one step", async () => {
    const start = smallApp();
    delete start["src/app/AGENTS.md"];
    delete start["supabase/AGENTS.md"];
    const { io: captured, err } = capture();
    const result = await runConventionsBuild([], captured, memoryFiles(start).files);
    expect(result.say).toContain("There is 1 more problem; each is listed with --json.");
    expect(err).toHaveLength(2);
  });

  it("refuses an option it does not take", async () => {
    const app = memoryFiles(smallApp());
    expect(await runConventionsBuild(["--force"], io(), app.files)).toMatchObject({
      code: "unknown_option",
    });
  });

  it("asks nothing and prints one JSON document through the frame", async () => {
    const app = memoryFiles(smallApp());
    const command: Command = {
      name: "conventions build",
      summary: "",
      flags: [],
      run: (args, i) => runConventionsBuild(args, i, app.files),
    };
    const { io: captured, out } = capture();
    expect(await run(["conventions", "build", "--json"], captured, [command])).toBe(0);
    expect(out).toHaveLength(1);
    const document = JSON.parse(out[0] ?? "");
    expect(document).toMatchObject({ status: "ok", rules: { always: 2 } });
    expect(document.written).toHaveLength(10);

    const check = capture();
    app.held.set(INDEX_PATH, "edited by hand\n");
    expect(await run(["conventions", "build", "--check", "--json"], check.io, [command])).toBe(1);
    expect(JSON.parse(check.out[0] ?? "")).toMatchObject({
      status: "failed",
      code: "stale",
      problems: [{ path: INDEX_PATH }],
    });
  });
});
