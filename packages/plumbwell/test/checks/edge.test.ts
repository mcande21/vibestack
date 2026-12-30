import { describe, expect, it } from "vitest";
import { changedIn } from "../../src/checks/edge.js";
import { startOf } from "../../src/programs.js";

it("reads Git's list of changes, where a rename is followed by its old name", () => {
  expect(changedIn(" M src/a b.ts\0R  new.ts\0old.ts\0?? x.ts\0")).toEqual([
    "src/a b.ts",
    "new.ts",
    "x.ts",
  ]);
});

describe("starting a program", () => {
  it("starts it directly, except npm's on Windows", () => {
    expect(startOf("npx", ["a"], "linux")).toEqual({ command: "npx", args: ["a"], shell: false });
    expect(startOf("git", ["a"], "win32")).toEqual({ command: "git", args: ["a"], shell: false });
    expect(startOf("npx", ["--type", "security"], "win32")).toEqual({
      command: "npx.cmd --type security",
      args: [],
      shell: true,
    });
  });

  it("refuses an argument the shell on Windows could read as something else", () => {
    expect(() => startOf("npx", ["a & b"], "win32")).toThrow("quoting");
  });
});
