// The built `plumbwell`, run as an agent runs it: no terminal, a time limit, real exit codes.
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { runWithNoTerminal } from "../../../scripts/harness/no-terminal.mjs";
import { resultProblems } from "../../../scripts/harness/result-schema.mjs";
import { makeScratchApp } from "../../../scripts/harness/scratch-app.mjs";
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
