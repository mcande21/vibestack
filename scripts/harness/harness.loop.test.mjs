// The harness tried for real: these start processes, so they run under `pnpm test:commands`.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { runWithNoTerminal } from "./no-terminal.mjs";
import { isInside, makeScratchApp, ROOT } from "./scratch-app.mjs";
import { standInSettings } from "./stand-ins/index.mjs";

let app;
beforeEach(() => {
  app = makeScratchApp({ empty: true });
});
afterEach(() => app.remove());

describe("running with no terminal", () => {
  it("ends a command that waits for an answer, and says the limit did it", async () => {
    const waits = join(app.path, "waits.mjs");
    writeFileSync(waits, "process.stdin.resume();");
    const run = (input) =>
      runWithNoTerminal(process.execPath, [waits], { input, cwd: app.path, timeoutMs: 1500 });
    const [silent, closed] = await Promise.all([run("silent"), run("closed")]);
    expect(silent.timedOut).toBe(true);
    expect(closed).toMatchObject({ timedOut: false, code: 0 });
  });
});

describe("the stand-in programs", () => {
  const ask = (program, args, recordings) =>
    runWithNoTerminal(program, args, {
      input: "closed",
      cwd: app.path,
      env: standInSettings(recordings, join(app.path, "calls")),
    });

  it("answer from the recording and write down each call", async () => {
    const recordings = ["supabase/signed-out", "vercel/signed-out", "gh/signed-out"];
    const answers = [
      await ask("supabase", ["projects", "list", "--output-format", "json"], recordings),
      await ask("vercel", ["whoami", "--json"], recordings),
      await ask("gh", ["auth", "status"], recordings),
    ];
    expect(answers.map(({ code }) => code)).toEqual([1, 1, 1]);
    expect(answers[0].stderr).toContain("Access token not provided");
    const calls = readFileSync(join(app.path, "calls"), "utf8").trim().split("\n");
    expect(calls.map((line) => JSON.parse(line)[0])).toEqual(["supabase", "vercel", "gh"]);
  });

  it("exit 97 and name the arguments when nothing was recorded", async () => {
    const outcome = await ask("gh", ["repo", "create", "my app"], ["gh/signed-out"]);
    expect(outcome.code).toBe(97);
    expect(outcome.stderr).toBe("no recorded answer for: gh repo create my app\n");
    expect((await ask("vercel", ["whoami", "--json"], [])).code).toBe(97);
  });
});

describe("a scratch app", () => {
  it("is the template outside the repository, with a history, and is removed", () => {
    const made = makeScratchApp({ git: true });
    try {
      expect(isInside(made.path, ROOT)).toBe(false);
      expect(existsSync(join(made.path, "src/app/page.tsx"))).toBe(true);
      expect(existsSync(join(made.path, "node_modules"))).toBe(false);
      expect(existsSync(join(made.path, ".git/HEAD"))).toBe(true);
    } finally {
      made.remove();
    }
    expect(existsSync(made.path)).toBe(false);
  });
});
