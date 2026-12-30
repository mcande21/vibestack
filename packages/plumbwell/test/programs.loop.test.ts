// The one module that runs other programs, with real ones.
import { expect, it } from "vitest";
import { runProgram } from "../src/programs.js";

const run = (code: string, timeoutMs = 5000) =>
  runProgram(process.execPath, ["-e", code], { cwd: ".", env: process.env, timeoutMs });

it("gives the exit code and what was printed", async () => {
  expect(await run("console.log('hi'); process.exit(3)")).toEqual({
    ran: true,
    code: 3,
    stdout: "hi\n",
  });
});

it("ends a program that takes too long, and says so", async () => {
  expect(await run("setInterval(() => {}, 1000)", 200)).toMatchObject({
    ran: false,
    timed_out: true,
  });
});

it("gives a question the end of input, and a missing program is a value", async () => {
  expect(
    await run("process.stdin.on('end', () => console.log('no answer')).resume()"),
  ).toMatchObject({ stdout: "no answer\n" });
  const none = await runProgram("no-such-program", [], { cwd: ".", env: {}, timeoutMs: 5000 });
  expect(none.ran).toBe(false);
});
