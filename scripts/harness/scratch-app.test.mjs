import { join, sep } from "node:path";
import { expect, it } from "vitest";
import { isCopied, isInside } from "./scratch-app.mjs";

it("copies the template's own files and nothing left behind or secret", () => {
  for (const name of ["src", "package.json", ".gitignore", ".env.example", "AGENTS.md"]) {
    expect(isCopied(name), name).toBe(true);
  }
  for (const name of [
    "node_modules",
    ".next",
    ".git",
    ".vercel",
    "next-env.d.ts",
    "tsconfig.tsbuildinfo",
    ".env",
    ".env.local",
  ]) {
    expect(isCopied(name), name).toBe(false);
  }
});

it("knows a folder inside the repository from one beside it", () => {
  const root = join(sep, "work", "repo");
  expect(isInside(root, root)).toBe(true);
  expect(isInside(join(root, "tmp"), root)).toBe(true);
  expect(isInside(join(root, "..tmp"), root)).toBe(true);
  expect(isInside(join(sep, "work", "repo-other"), root)).toBe(false);
  expect(isInside(join(sep, "tmp"), root)).toBe(false);
});
