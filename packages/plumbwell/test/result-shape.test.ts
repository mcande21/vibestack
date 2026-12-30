import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { resultProblems } from "../../../scripts/harness/result-schema.mjs";
import { run } from "../src/cli.js";
import { runDoctor } from "../src/commands/doctor.js";
import type { Command } from "../src/commands/registry.js";
import { runConventionsBuild } from "../src/conventions/run.js";
import { runBuild, runInit } from "../src/design/run.js";
import { todoHuman } from "../src/doctor/check.js";
import { failed, humanAction, ok, type Result } from "../src/result.js";
import { memoryFiles as rulesInMemory, smallApp } from "./conventions/fixtures.js";
import { memoryFiles, NEUTRAL_FILE, STYLESHEET_TEXT } from "./design/fixtures.js";
import { check, machine } from "./doctor/stand-in.js";
import { capture, command } from "./helpers.js";

/** Runs one line through the frame with --json and says what is wrong with what it prints. */
async function problemsOf(line: string[], commands?: readonly Command[]) {
  const { io, out } = capture();
  const code = await run([...line, "--json"], io, commands);
  expect(out).toHaveLength(1);
  return resultProblems(JSON.parse(out[0] ?? ""), code);
}

const does = (name: string, act: (args: string[]) => Promise<Result>): Command => ({
  name,
  summary: `Does ${name}`,
  flags: [],
  run: act,
});

describe("what --json prints fits the published shape", () => {
  it("for everything the frame says itself", async () => {
    for (const line of [
      [],
      ["--help"],
      ["--version"],
      ["nope"],
      ["--nope"],
      ["doctor", "--help"],
    ]) {
      expect(await problemsOf(line), line.join(" ")).toEqual([]);
    }
    const action = humanAction({ step: "sign_in", say: "Sign in.", thenRun: "plumbwell setup" });
    for (const outcome of [
      ok({ made: 1 }),
      failed("broken", "It broke."),
      action,
      new Error("x"),
    ]) {
      expect(await problemsOf(["go"], [command("go", outcome)])).toEqual([]);
    }
  });

  it("for doctor: all well, a person's step, a wrong option and no app", async () => {
    const well = [check("one")];
    const person = [check("one", todoHuman("sign_in", "Sign in.", "https://example.com"))];
    for (const [line, checks, edge] of [
      [["doctor"], well, machine()],
      [["doctor"], person, machine()],
      [["doctor", "--only", "nope"], well, machine()],
      [["doctor", "--nope"], well, machine()],
      [["doctor", "--only"], well, machine()],
      [["doctor"], well, machine({ root: undefined })],
    ] as const) {
      const doctor = does("doctor", (args) => runDoctor(args, edge, checks));
      expect(await problemsOf([...line], [doctor]), line.join(" ")).toEqual([]);
    }
  });

  it("for the design and conventions commands", async () => {
    const io = capture().io;
    const app = { "DESIGN.md": NEUTRAL_FILE, "src/app/globals.css": STYLESHEET_TEXT };
    for (const files of [app, {}]) {
      for (const args of [[], ["--check"], ["--nope"], ["--name", "Tidy"]]) {
        for (const act of [runBuild, runInit]) {
          const design = does("design", (rest) => act(rest, io, memoryFiles(files).files));
          expect(await problemsOf(["design", ...args], [design]), args.join(" ")).toEqual([]);
        }
      }
    }
    for (const files of [smallApp(), {}]) {
      for (const args of [[], ["--check"], ["--nope"]]) {
        const conventions = does("rules", (rest) =>
          runConventionsBuild(rest, io, rulesInMemory(files).files),
        );
        expect(await problemsOf(["rules", ...args], [conventions]), args.join(" ")).toEqual([]);
      }
    }
  });
});

describe("the published shape", () => {
  it("fits the example in the product specification", () => {
    const text = readFileSync(
      new URL("../../../docs/spec/01-product-specification.md", import.meta.url),
      "utf8",
    );
    const section = text.slice(text.indexOf("### 5.2 "), text.indexOf("### 5.3 "));
    const example = /```json\n([\s\S]*?)```/.exec(section)?.[1];
    expect(resultProblems(JSON.parse(example ?? ""), 10)).toEqual([]);
  });

  it("refuses a renamed key, an extra key for a person's step and the wrong exit code", () => {
    // Read from text: a value with a key named "then" is not written in code.
    const action = JSON.parse(
      '{"status":"human_action_required","step":"a","say":"Do it.","then":"plumbwell setup"}',
    );
    expect(resultProblems(action, 10)).toEqual([]);
    expect(resultProblems(action, 2)).toHaveLength(1);
    expect(resultProblems({ ...action, extra: "x" }, 10)).not.toEqual([]);
    expect(resultProblems({ status: "failed", code: "a", message: "x" }, 1)).not.toEqual([]);
    expect(resultProblems({ status: "ok", camelCase: 1 }, 0)).not.toEqual([]);
    expect(resultProblems({ status: "done" }, 0)).not.toEqual([]);
  });
});

it("the help text is as stored", async () => {
  const { io, out } = capture();
  await run(["--help"], io);
  const text = `${out.join("\n").replace(/v\d+\.\d+\.\d+\S*/, "v<version>")}\n`;
  await expect(text).toMatchFileSnapshot("./stored/help.txt");
});
