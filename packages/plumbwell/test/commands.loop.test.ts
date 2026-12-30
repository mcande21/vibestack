// The built `plumbwell`, run as an agent runs it: no terminal, a time limit, real exit codes.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { runWithNoTerminal } from "../../../scripts/harness/no-terminal.mjs";
import { resultProblems } from "../../../scripts/harness/result-schema.mjs";
import { makeScratchApp } from "../../../scripts/harness/scratch-app.mjs";
import { keyShaped } from "../../../scripts/harness/secrets.mjs";
import { COMMANDS } from "../src/commands/registry.js";

const BIN = fileURLToPath(new URL("../dist/bin.js", import.meta.url));

let app: ReturnType<typeof makeScratchApp>;
let nowhere: ReturnType<typeof makeScratchApp>;
beforeAll(() => {
  app = makeScratchApp({ git: true });
  nowhere = makeScratchApp({ empty: true });
});
afterAll(() => {
  app.remove();
  nowhere.remove();
});

// Every command in the registry, so that a new one is tried without a line here.
const lines = [
  [],
  ["--help"],
  ["--version"],
  ["nope"],
  ...COMMANDS.flatMap(({ name }) => [name.split(" "), [...name.split(" "), "--nope"]]),
];

describe.each(["closed", "silent"] as const)("with no terminal and input %s", (input) => {
  it.each(lines.map((line) => [["plumbwell", ...line].join(" "), line] as const))(
    "%s gives one document and an exit code of the contract, in an app and outside one",
    async (_name, line) => {
      // One after the other: a command may write to the app it is run in.
      for (const { path } of [app, nowhere]) {
        const outcome = await runWithNoTerminal(process.execPath, [BIN, ...line, "--json"], {
          input,
          cwd: path,
        });
        expect(outcome.timedOut).toBe(false);
        expect(resultProblems(JSON.parse(outcome.stdout), outcome.code)).toEqual([]);
      }
    },
  );
});

it("without --json prints words: an answer on standard output, a failure on standard error", async () => {
  const run = (...args: string[]) =>
    runWithNoTerminal(process.execPath, [BIN, ...args], { input: "closed", cwd: nowhere.path });
  const [help, wrong] = await Promise.all([run("--help"), run("nope")]);
  expect(help).toMatchObject({ code: 0, stderr: "" });
  expect(help.stdout).toContain("Usage:");
  expect(wrong).toMatchObject({ code: 1, stdout: "" });
  expect(wrong.stderr).toContain('"nope"');
});

describe("plumbwell check, on real files and a real Git", () => {
  let own: ReturnType<typeof makeScratchApp>;
  beforeAll(() => {
    own = makeScratchApp({ git: true });
  });
  afterAll(() => own.remove());

  const check = async (args: string[], cwd = own.path) => {
    const outcome = await runWithNoTerminal(
      process.execPath,
      [BIN, "check", ...args, "--fast", "--json"],
      { input: "closed", cwd },
    );
    const result = JSON.parse(outcome.stdout);
    const failures: { check: string }[] = result.failures ?? [];
    return { code: outcome.code, result, failed: [...new Set(failures.map((one) => one.check))] };
  };

  it("holds for a new app, and fails for each fault put in it", async () => {
    expect(await check([])).toMatchObject({ code: 0, failed: [] });
    writeFileSync(join(own.path, "supabase/migrations/1_a.sql"), "create table a (id uuid);\n");
    writeFileSync(
      join(own.path, "src/app/bad.tsx"),
      `"use client";\nimport postgres from "postgres";\nconst key = "${keyShaped()}";\n`,
    );
    const all = ["secrets", "access-rules", "boundary", "changes"];
    expect(await check([])).toMatchObject({ code: 1, failed: all });
    expect(await check(["--files", "src/app/bad.tsx"])).toMatchObject({
      failed: ["secrets", "boundary", "changes"],
    });
  });

  it("with --staged looks at what Git is about to commit, not at the disk", async () => {
    expect(await check(["--staged"])).toMatchObject({ code: 0, failed: [] });
    execFileSync("git", ["add", "src/app/bad.tsx"], { cwd: own.path });
    // Put right on the disk only: the commit would still carry the key.
    writeFileSync(join(own.path, "src/app/bad.tsx"), "export {};\n");
    expect(await check(["secrets", "--staged"])).toMatchObject({ code: 1, failed: ["secrets"] });
    expect(await check(["secrets"])).toMatchObject({ code: 0 });
  });

  it("does not hold from a folder inside the app, or where there is no history", async () => {
    for (const cwd of [join(own.path, "src/app"), nowhere.path]) {
      expect(await check([], cwd)).toMatchObject({
        code: 1,
        result: { code: "checks_not_run" },
      });
    }
  });
});

it.each(COMMANDS.flatMap(({ name, flags }) => flags.map((flag) => [name, flag] as const)))(
  "plumbwell %s takes the option %s, as its line in the registry says",
  async (name, flag) => {
    const outcome = await runWithNoTerminal(
      process.execPath,
      [BIN, ...name.split(" "), flag, "--json"],
      { input: "closed", cwd: nowhere.path },
    );
    // An option that wants a value is refused too, for having none, so it is the words that tell.
    const { say } = JSON.parse(outcome.stdout);
    expect(String(say)).not.toMatch(/unknown option|does not know/i);
  },
);
