import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// The contract is written once, in packages/plumbwell, and copied here (docs/conventions.md,
// section 3). This is the check that compares the copies.
const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

describe("the copied contract", () => {
  it.each(["result.ts", "io.ts"])("%s is the same as the original", (file) => {
    const original = read(`../../plumbwell/src/${file}`);
    const copy = read(`../src/contract/${file}`);
    const header = copy.slice(0, copy.length - original.length);
    expect(
      copy.endsWith(original),
      `src/contract/${file} is stale. Run: pnpm --filter create-plumbwell contract:copy`,
    ).toBe(true);
    expect(header.split("\n").every((line) => line === "" || line.startsWith("//"))).toBe(true);
  });
});
