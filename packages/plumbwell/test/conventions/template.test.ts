// Holds the template to the catalogue: its rule files are exact copies of conventions/base, and
// its built files are what `plumbwell conventions build` writes from them, within the budgets.
// It reads files of this repository and nothing else.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { conventionFilesIn } from "../../src/conventions/commands.js";
import {
  ALWAYS_LIMIT,
  BASE_RULES_DIR,
  DIRECTORY_GUIDE_LINES,
  lineCount,
  ROOT_GUIDE,
  ROOT_GUIDE_LINES,
} from "../../src/conventions/plan.js";
import type { ConventionFiles } from "../../src/conventions/run.js";
import { runConventionsBuild } from "../../src/conventions/run.js";
import { capture } from "../helpers.js";

const root = fileURLToPath(new URL("../../../..", import.meta.url));
const catalogue = join(root, "conventions", "base");
const template = join(root, "templates", "default");

describe("the template's conventions", () => {
  it("holds an exact copy of every rule in conventions/base, and no other", () => {
    const names = readdirSync(catalogue).sort();
    expect(
      readdirSync(join(template, BASE_RULES_DIR)).sort(),
      "Run `pnpm --filter plumbwell conventions:copy`.",
    ).toEqual(names);
    for (const name of names) {
      expect(
        readFileSync(join(template, BASE_RULES_DIR, name), "utf8"),
        `${name}: run \`pnpm --filter plumbwell conventions:copy\`.`,
      ).toBe(readFileSync(join(catalogue, name), "utf8"));
    }
  });

  it("is what the build writes from those rules, within the budgets", async () => {
    const real = conventionFilesIn(template);
    const written: string[] = [];
    // A stand-in that reads the template and refuses to change it.
    const files: ConventionFiles = {
      read: real.read,
      list: real.list,
      write: async (path) => {
        written.push(path);
      },
      remove: async (path) => {
        written.push(path);
      },
    };
    const result = await runConventionsBuild(["--check"], capture().io, files);
    expect(
      result,
      "Build packages/plumbwell and run `plumbwell conventions build` in templates/default.",
    ).toMatchObject({ status: "ok" });
    expect(written).toEqual([]);

    const rules = result.status === "ok" ? (result.rules as { always: number }) : undefined;
    expect(rules?.always).toBeLessThanOrEqual(ALWAYS_LIMIT);
    expect(lineCount((await real.read(ROOT_GUIDE)) ?? "")).toBeLessThan(ROOT_GUIDE_LINES);
    const guide = await real.read("supabase/AGENTS.md");
    expect(lineCount(guide ?? "")).toBeGreaterThan(0);
    expect(lineCount(guide ?? "")).toBeLessThan(DIRECTORY_GUIDE_LINES);
  });
});
