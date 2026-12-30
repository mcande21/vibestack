// The template app as the checks see it, read from this repository, with some files put in place.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { isCopied } from "../../../../scripts/harness/scratch-app.mjs";
import type { CheckInput } from "../../src/checks/check.js";
import { appOf } from "./fixtures.js";

const TEMPLATE = fileURLToPath(new URL("../../../../templates/default", import.meta.url));

function filesUnder(folder: string): string[] {
  return readdirSync(join(TEMPLATE, folder), { withFileTypes: true }).flatMap((entry) => {
    if (!isCopied(entry.name)) return [];
    const path = folder === "" ? entry.name : `${folder}/${entry.name}`;
    return entry.isDirectory() ? filesUnder(path) : [path];
  });
}

export function templateApp(
  changed: Readonly<Record<string, string | ((text: string) => string)>> = {},
): CheckInput {
  const files: Record<string, string> = {};
  for (const path of filesUnder("")) files[path] = readFileSync(join(TEMPLATE, path), "utf8");
  for (const [path, next] of Object.entries(changed)) {
    files[path] = typeof next === "string" ? next : next(files[path] ?? "");
  }
  return appOf(files);
}
