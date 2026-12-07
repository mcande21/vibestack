import { describe, expect, it } from "vitest";
import { spawningFor } from "../src/programs.js";

describe("spawningFor", () => {
  it("starts a program directly, with its arguments as a list", () => {
    expect(spawningFor("git", ["commit", "--message", "Two words"], "linux")).toEqual({
      command: "git",
      args: ["commit", "--message", "Two words"],
      shell: false,
    });
    expect(spawningFor("npm", ["install"], "darwin").shell).toBe(false);
    expect(spawningFor("git", ["add", "--all"], "win32").shell).toBe(false);
  });

  it("on Windows starts npm through a shell, as one line and no list", () => {
    expect(spawningFor("npm", ["install", "--no-audit", "--no-fund"], "win32")).toEqual({
      command: "npm.cmd install --no-audit --no-fund",
      args: [],
      shell: true,
    });
  });

  it("refuses to build a line from an argument that would need quoting", () => {
    expect(() => spawningFor("npm", ["install", "a b"], "win32")).toThrow();
    expect(() => spawningFor("npm", ["install", "x&calc"], "win32")).toThrow();
  });
});
