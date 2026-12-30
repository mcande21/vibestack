// The built `create-plumbwell`, run as an agent runs it: no terminal, a time limit, real exit
// codes. Nothing here installs packages, so nothing reaches the network.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { runWithNoTerminal } from "../../../scripts/harness/no-terminal.mjs";
import { resultProblems } from "../../../scripts/harness/result-schema.mjs";
import { GIT_IDENTITY, makeScratchApp } from "../../../scripts/harness/scratch-app.mjs";

const BIN = fileURLToPath(new URL("../dist/bin.js", import.meta.url));

let folder: ReturnType<typeof makeScratchApp>;
beforeEach(() => {
  folder = makeScratchApp({ empty: true });
});
afterEach(() => folder.remove());

describe.each(["closed", "silent"] as const)("with no terminal and input %s", (input) => {
  const run = async (args: string[], env: Record<string, string> = GIT_IDENTITY) => {
    const outcome = await runWithNoTerminal(process.execPath, [BIN, ...args, "--json"], {
      input,
      cwd: folder.path,
      env,
    });
    expect(outcome.timedOut).toBe(false);
    const document = JSON.parse(outcome.stdout);
    expect(resultProblems(document, outcome.code)).toEqual([]);
    return document;
  };

  it("answers --help and --version", async () => {
    expect(await run(["--help"])).toMatchObject({ status: "ok" });
    expect(await run(["--version"])).toMatchObject({ status: "ok" });
  });

  it("names what is missing in place of asking for it", async () => {
    expect(await run([])).toMatchObject({ status: "failed", code: "name_missing" });
    expect(await run(["my-app", "--nope"])).toMatchObject({ code: "unknown_option" });
    expect(await run(["my-app", "--here"])).toMatchObject({ code: "folder_in_use" });
  });

  it("says so when Git is not on the computer", async () => {
    const env = { ...GIT_IDENTITY, PATH: folder.path };
    expect(await run(["my-app", "--no-install"], env)).toMatchObject({ code: "git_missing" });
  });

  it("makes an app with its name in it and one commit", async () => {
    expect(await run(["my-app", "--no-install"])).toMatchObject({ status: "ok" });
    const app = join(folder.path, "my-app");
    expect(JSON.parse(readFileSync(join(app, "package.json"), "utf8")).name).toBe("my-app");
    expect(existsSync(join(app, ".plumbwell/project.json"))).toBe(true);
    const log = await runWithNoTerminal("git", ["rev-list", "--count", "HEAD"], {
      input: "closed",
      cwd: app,
    });
    expect(log.stdout.trim()).toBe("1");
  });
});
