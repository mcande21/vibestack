// Reads the app's code as text: its imports, its markers and where an import leads. Pure.
// It reads lines and does not parse the program, which keeps the checks under two seconds and free
// of a dependency. What it can miss: an import whose path is built at run time.
import { posix } from "node:path";

const CODE = /\.(tsx?|jsx?|mjs|cjs|mts|cts)$/;
const TEST = /\.(test|spec)\.[a-z]+$|(^|\/)__tests__\//;

/** Code under `src` that is part of the running app. */
export function isAppCode(path: string): boolean {
  return path.startsWith("src/") && CODE.test(path) && !TEST.test(path) && !path.endsWith(".d.ts");
}

/** The text with every comment turned into spaces, so that positions and lines stay the same. */
export function withoutComments(text: string): string {
  // A string or a comment, whichever starts first: a "//" inside an address is not a comment.
  const pattern =
    /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\[\s\S]|[^`\\])*`|\/\/[^\n]*|\/\*[\s\S]*?\*\//g;
  return text.replace(pattern, (found) =>
    found.startsWith("//") || found.startsWith("/*") ? found.replace(/[^\n]/g, " ") : found,
  );
}

export interface Import {
  specifier: string;
  index: number;
}

/** What a file imports. An import of types only is left out: nothing of it reaches the browser. */
export function importsOf(code: string): Import[] {
  const found: Import[] = [];
  const statement =
    /\b(?:import|export)\s+(type\s+(?!from\b)|)(?:[\w$\s{},*]*?\bfrom\s*)?(["'])([^"'\n]+)\2/g;
  for (const m of code.matchAll(statement)) {
    if (m[1] === "" && m[3] !== undefined) found.push({ specifier: m[3], index: m.index });
  }
  for (const m of code.matchAll(/\b(?:import|require)\s*\(\s*(["'`])([^"'`\n]+)\1/g)) {
    if (m[2] !== undefined) found.push({ specifier: m[2], index: m.index });
  }
  return found.sort((a, b) => a.index - b.index);
}

/** Whether the file starts with the marker, as in `"use client"`. */
export function hasDirective(code: string, directive: string): boolean {
  const opening = /^(?:\s*(?:"[^"\n]*"|'[^'\n]*')\s*;?)*/.exec(code)?.[0] ?? "";
  return opening.includes(`"${directive}"`) || opening.includes(`'${directive}'`);
}

const ENDINGS = ["", ".ts", ".tsx", ".js", ".jsx", ".mjs", ".mts"];

/**
 * The file of the app an import leads to, or undefined for a package. A path that leads to no file
 * is given back as written, so that a rule about a place still sees it.
 */
export function resolveImport(
  from: string,
  specifier: string,
  files: ReadonlySet<string>,
): string | undefined {
  let base: string;
  if (specifier.startsWith("@/")) base = posix.normalize(`src/${specifier.slice(2)}`);
  else if (/^\.\.?(\/|$)/.test(specifier))
    base = posix.normalize(posix.join(posix.dirname(from), specifier));
  else return undefined;
  const bases = [base, base.replace(/\.[mc]?jsx?$/, "")];
  for (const start of bases) {
    for (const ending of ENDINGS) {
      if (files.has(start + ending)) return start + ending;
      if (ending !== "" && files.has(`${start}/index${ending}`)) return `${start}/index${ending}`;
    }
  }
  return base;
}

/** A path with its code ending left off: "src/lib/supabase/admin". */
export function withoutEnding(path: string): string {
  return path.replace(CODE, "");
}
