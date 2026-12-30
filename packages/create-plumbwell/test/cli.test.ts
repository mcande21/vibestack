import { describe, expect, it } from "vitest";
import { resultProblems } from "../../../scripts/harness/result-schema.mjs";
import { run } from "../src/cli.js";
import { EXIT_FAILED, EXIT_HUMAN_ACTION, EXIT_OK } from "../src/contract/result.js";
import { COMMIT_MESSAGE } from "../src/messages.js";
import { CWD, capture, type Machine, machine, readyMachine } from "./helpers.js";

async function go(argv: string[], setup: ReturnType<typeof machine>, isTerminal = false) {
  const { io, out, err } = capture(isTerminal);
  const code = await run(argv, io, setup.system);
  return { code, out, err };
}

/** Runs with --json and gives back the one document. */
async function document(argv: string[], setup: ReturnType<typeof machine>) {
  const { code, out } = await go([...argv, "--json"], setup);
  expect(out).toHaveLength(1);
  const doc = JSON.parse(out[0] ?? "") as Record<string, unknown>;
  // Every document in these tests is held to the published shape.
  expect(resultProblems(doc, code)).toEqual([]);
  return { code, doc };
}

describe("help, version and options", () => {
  it("prints help", async () => {
    const { code, out } = await go(["--help"], machine());
    expect(code).toBe(EXIT_OK);
    expect(out.join("\n")).toContain("Usage:");
    expect(out.join("\n")).toContain("--here");
    const text = `${out.join("\n").replace(/v\d+\.\d+\.\d+\S*/, "v<version>")}\n`;
    await expect(text).toMatchFileSnapshot("./stored/help.txt");
  });

  it("prints the version", async () => {
    const { code, out } = await go(["-v"], machine());
    expect(code).toBe(EXIT_OK);
    expect(out[0]).toMatch(/^\d+\.\d+\.\d+/);
  });

  it("rejects an unknown option before doing anything", async () => {
    const setup = readyMachine();
    const { code, err } = await go(["my-app", "--nope"], setup);
    expect(code).toBe(EXIT_FAILED);
    expect(err.join("\n")).toContain('"--nope"');
    expect(err.join("\n")).toContain("--help");
    expect(setup.ran).toEqual([]);
  });
});

describe("an agent scaffolds with flags", () => {
  it("copies, installs, commits and prints one ok document", async () => {
    const setup = readyMachine();
    const { code, doc } = await document(["my-app"], setup);
    expect(code).toBe(EXIT_OK);
    expect(doc).toMatchObject({
      status: "ok",
      path: `${CWD}/my-app`,
      name: "my-app",
      installed: true,
      committed: true,
      next: "npx plumbwell setup",
    });
    expect(setup.copied).toEqual([
      { target: `${CWD}/my-app`, name: { folder: "my-app", shown: "My App" } },
    ]);
    expect(setup.ran.slice(3)).toEqual([
      "npm install --no-audit --no-fund",
      "git init --initial-branch=main",
      "git add --all",
      `git commit --message ${COMMIT_MESSAGE}`,
    ]);
    expect(setup.questions).toEqual([]);
  });

  it("keeps progress off standard output", async () => {
    const { out, err } = await go(["my-app", "--json"], readyMachine());
    expect(out).toHaveLength(1);
    expect(err.length).toBeGreaterThan(0);
  });

  it("does not install with --no-install, and names the install as the next step", async () => {
    const setup = readyMachine();
    const { code, doc } = await document(["my-app", "--no-install"], setup);
    expect(code).toBe(EXIT_OK);
    expect(doc).toMatchObject({ installed: false, committed: true, next: "npm install" });
    expect(setup.ran.some((line) => line.startsWith("npm"))).toBe(false);
  });
});

describe("the name", () => {
  it("fails without waiting when there is no name and no terminal", async () => {
    const setup = readyMachine();
    const { code, doc } = await document([], setup);
    expect(code).toBe(EXIT_FAILED);
    expect(doc.code).toBe("name_missing");
    expect(doc.say).toContain("npx create-plumbwell my-app");
    expect(setup.questions).toEqual([]);
    expect(setup.copied).toEqual([]);
  });

  it("asks a person at a terminal, and asks again after a name that cannot be used", async () => {
    const setup = readyMachine({ answers: ["123", "My Shop"] });
    const { code, err } = await go([], setup, true);
    expect(code).toBe(EXIT_OK);
    expect(setup.questions).toHaveLength(2);
    expect(err.join("\n")).toContain("That name cannot be used");
    expect(setup.copied[0]).toEqual({
      target: `${CWD}/my-shop`,
      name: { folder: "my-shop", shown: "My Shop" },
    });
  });

  it("stops asking after three names that cannot be used", async () => {
    const setup = readyMachine({ answers: ["", "", ""] });
    const { code } = await go([], setup, true);
    expect(code).toBe(EXIT_FAILED);
    expect(setup.questions).toHaveLength(3);
  });

  it("refuses a name that cannot be used", async () => {
    const { code, doc } = await document(["123"], readyMachine());
    expect(code).toBe(EXIT_FAILED);
    expect(doc.code).toBe("name_invalid");
  });
});

describe("the folder", () => {
  it("writes nothing into a folder that already has files", async () => {
    const setup = readyMachine({ files: [`${CWD}/my-app/notes.txt`] });
    const { code, doc } = await document(["my-app"], setup);
    expect(code).toBe(EXIT_FAILED);
    expect(doc.code).toBe("folder_in_use");
    expect(doc.say).toContain("Choose another name");
    expect(setup.copied).toEqual([]);
    expect(setup.ran.some((line) => line.startsWith("npm"))).toBe(false);
  });

  it("with --here uses this folder and its repository, and takes the name from the folder", async () => {
    const cwd = "/work/corner-shop";
    const setup = readyMachine({ cwd, files: [`${cwd}/.git/HEAD`] });
    const { code, doc } = await document(["--here"], setup);
    expect(code).toBe(EXIT_OK);
    expect(doc.path).toBe(cwd);
    expect(setup.copied[0]?.name).toEqual({ folder: "corner-shop", shown: "Corner Shop" });
    expect(setup.ran.some((line) => line.startsWith("git init"))).toBe(false);
    expect(setup.ran).toContain("git add --all");
  });

  it("with --here refuses a folder that has files", async () => {
    const setup = readyMachine({ files: [`${CWD}/.git/HEAD`, `${CWD}/README.md`] });
    const { doc } = await document(["shop", "--here"], setup);
    expect(doc.code).toBe("folder_in_use");
    expect(setup.copied).toEqual([]);
  });
});

describe("a second run", () => {
  const copiedAlready = [`${CWD}/my-app/.plumbwell/project.json`, `${CWD}/my-app/package.json`];

  it("after a failed install, installs and commits without copying again", async () => {
    const failing: Machine = {
      install: { status: "exited", code: 1, stdout: "", stderr: "npm error network" },
    };
    const first = readyMachine(failing);
    const { code, doc } = await document(["my-app"], first);
    expect(code).toBe(EXIT_FAILED);
    expect(doc.code).toBe("install_failed");
    expect(doc.say).toContain("npx create-plumbwell my-app --json");
    expect(doc.detail).toBe("npm error network");
    expect(first.ran.some((line) => line.startsWith("git commit"))).toBe(false);

    const second = readyMachine({ files: [...first.files] });
    const again = await document(["my-app"], second);
    expect(again.code).toBe(EXIT_OK);
    expect(second.copied).toEqual([]);
    expect(second.ran).toContain("npm install --no-audit --no-fund");
    expect(second.ran).toContain("git init --initial-branch=main");
  });

  it("does nothing when everything is done", async () => {
    const setup = readyMachine({
      files: [
        ...copiedAlready,
        `${CWD}/my-app/.git/HEAD`,
        `${CWD}/my-app/node_modules/.package-lock.json`,
      ],
      committed: true,
    });
    const { code, doc } = await document(["my-app"], setup);
    expect(code).toBe(EXIT_OK);
    expect(doc).toMatchObject({ installed: true, committed: true });
    expect(setup.copied).toEqual([]);
    expect(setup.ran.filter((line) => /^(npm|git (init|add|commit))/.test(line))).toEqual([]);
  });
});

describe("failures of other programs", () => {
  it("says the install took too long", async () => {
    const { doc } = await document(["my-app"], readyMachine({ install: { status: "timed_out" } }));
    expect(doc.code).toBe("install_failed");
    expect(doc.say).toContain("took too long");
  });

  it("says npm was not found", async () => {
    const { doc } = await document(["my-app"], readyMachine({ install: { status: "not_found" } }));
    expect(doc.code).toBe("install_failed");
    expect(doc.say).toContain("npm");
  });

  it("says the commit failed, with the program's words as detail only", async () => {
    const setup = readyMachine({
      commit: { status: "exited", code: 128, stdout: "", stderr: "fatal: cannot lock ref" },
    });
    const { code, doc } = await document(["my-app"], setup);
    expect(code).toBe(EXIT_FAILED);
    expect(doc.code).toBe("commit_failed");
    expect(doc.say).not.toContain("fatal");
    expect(doc.detail).toBe("fatal: cannot lock ref");
  });

  it("turns a fault into one plain sentence, never a stack trace", async () => {
    const setup = readyMachine();
    setup.system.copyTemplate = () => {
      throw new Error("boom");
    };
    const { code, err } = await go(["my-app"], setup);
    expect(code).toBe(EXIT_FAILED);
    expect(err.at(-1)).toContain("a fault in Plumbwell itself");
    expect(err.join("\n")).not.toContain("boom");
  });
});

describe("the machine is checked first", () => {
  it("copies nothing when Node.js is too old, and gives the versions and the link", async () => {
    const setup = readyMachine({ nodeVersion: "v20.11.1" });
    const { code, doc } = await document(["my-app"], setup);
    expect(code).toBe(EXIT_FAILED);
    expect(doc.code).toBe("node_too_old");
    expect(doc.say).toContain("20.11.1");
    expect(doc.say).toContain("22.20.0");
    expect(doc.url).toBe("https://nodejs.org/en/download");
    expect(setup.copied).toEqual([]);
  });

  it("stops for the person when Git has no identity, and invents none", async () => {
    const setup = machine();
    const { code, doc } = await document(["my-app"], setup);
    expect(code).toBe(EXIT_HUMAN_ACTION);
    expect(doc).toMatchObject({
      status: "human_action_required",
      step: "git_identity",
      // biome-ignore lint/suspicious/noThenProperty: the contract names this key, and its value is text.
      then: "npx create-plumbwell my-app --json",
    });
    expect(setup.copied).toEqual([]);
    expect(setup.ran.some((line) => line.includes("user.name "))).toBe(false);
  });

  it("prints the step for a person without --json", async () => {
    const { code, out } = await go(["my-app"], machine());
    expect(code).toBe(EXIT_HUMAN_ACTION);
    expect(out.join("\n")).toContain("Then run: npx create-plumbwell my-app");
  });

  it("lists everything missing and says the first only", async () => {
    const setup = readyMachine({ nodeVersion: "v18.0.0", gitFound: false });
    const { code, doc, ...rest } = await document(["my-app"], setup);
    expect(rest).toEqual({});
    expect(code).toBe(EXIT_FAILED);
    expect(doc.code).toBe("node_too_old");
    expect((doc.missing as Array<{ code: string }>).map((finding) => finding.code)).toEqual([
      "node_too_old",
      "git_missing",
    ]);
    expect(doc.say).not.toContain("Git");
  });
});
