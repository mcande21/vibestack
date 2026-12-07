import { lookFrom, renderDesignFile } from "../../src/design/look.js";
import type { AppFiles } from "../../src/design/run.js";
import { THEME_END, THEME_START } from "../../src/design/theme.js";

/** The neutral DESIGN.md, as `design init` writes it with no answers. */
export const NEUTRAL_FILE = renderDesignFile(lookFrom({}));

/** A stylesheet with a person's own rules on both sides of the marked part. */
export const STYLESHEET_TEXT = [
  '@import "tailwindcss";',
  "",
  ".mine-above { color: red; }",
  "",
  `/* ${THEME_START} */`,
  ":root { --background: #123456; }",
  `/* ${THEME_END} */`,
  "",
  ".mine-below { color: blue; }",
  "",
].join("\n");

/** The app's files held in memory, with a list of the paths written. */
export function memoryFiles(start: Record<string, string>) {
  const held = new Map(Object.entries(start));
  const written: string[] = [];
  const files: AppFiles = {
    read: async (path) => held.get(path),
    write: async (path, text) => {
      held.set(path, text);
      written.push(path);
    },
  };
  return { files, held, written };
}

/** The file with one line replaced. Throws when the line is not there: the fixture is wrong. */
export function withLine(text: string, find: RegExp, replacement: string): string {
  const lines = text.split("\n");
  const at = lines.findIndex((line) => find.test(line));
  if (at === -1) throw new Error(`No line matches ${String(find)}.`);
  lines[at] = replacement;
  return lines.join("\n");
}

/** The number of the first line that matches, counted from 1. */
export function lineOf(text: string, find: RegExp): number {
  return text.split("\n").findIndex((line) => find.test(line)) + 1;
}
