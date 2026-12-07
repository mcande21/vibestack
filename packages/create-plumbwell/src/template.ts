// The rules for the template's files: which are left out, how a name is stored inside the
// packed package, and where the app's name is written. Pure; src/copy.ts does the reading and
// writing, and src/build/pack-template.ts uses the same rules at build time.
import type { AppName } from "./app-name.js";

/** Left behind by running the template in place. Never part of a person's app. */
const LEFT_OUT = new Set([
  "node_modules",
  ".next",
  ".git",
  ".vercel",
  ".DS_Store",
  "coverage",
  "next-env.d.ts",
]);

export function isLeftOut(name: string): boolean {
  if (LEFT_OUT.has(name) || name.endsWith(".tsbuildinfo")) return true;
  // A settings file may hold a secret. Only the example, which holds names, is copied.
  return name !== ".env.example" && (name === ".env" || name.startsWith(".env."));
}

/**
 * npm leaves these names out of a package, or reads them as its own instructions, wherever they
 * are. The build stores each under another name and the copy gives it its own name back.
 */
const STORED_UNDER_ANOTHER_NAME = [
  ".gitignore",
  ".npmignore",
  ".npmrc",
  "package.json",
  "package-lock.json",
];
const STORED_PREFIX = "_stored_";

export function storedName(name: string): string {
  if (name.startsWith(STORED_PREFIX)) {
    throw new Error(`A template file may not be named "${name}": the prefix is taken.`);
  }
  return STORED_UNDER_ANOTHER_NAME.includes(name) ? STORED_PREFIX + name : name;
}

export function ownName(stored: string): string {
  return stored.startsWith(STORED_PREFIX) ? stored.slice(STORED_PREFIX.length) : stored;
}

/** The files the app's name is written into, by their path in the app, with "/" between names. */
export const FILES_WITH_THE_NAME = [
  "package.json",
  "package-lock.json",
  "src/lib/app-config.ts",
  "README.md",
];

const NAME_LINE = /^export const APP_NAME = .*;$/m;
const FIRST_HEADING = /^# .*$/m;

/**
 * The text of one of FILES_WITH_THE_NAME with the app's name in it. Throws when the place for
 * the name is not there: the template and this module have drifted apart, which is a bug that
 * the build catches before a person can meet it.
 */
export function withAppName(path: string, text: string, name: AppName): string {
  switch (path) {
    case "package.json": {
      const manifest = objectIn(path, text);
      manifest.name = name.folder;
      return `${JSON.stringify(manifest, null, 2)}\n`;
    }
    case "package-lock.json": {
      const lock = objectIn(path, text);
      lock.name = name.folder;
      const packages = lock.packages;
      if (typeof packages === "object" && packages !== null) {
        const root = (packages as Record<string, unknown>)[""];
        if (typeof root === "object" && root !== null) {
          (root as Record<string, unknown>).name = name.folder;
        }
      }
      return `${JSON.stringify(lock, null, 2)}\n`;
    }
    case "src/lib/app-config.ts":
      // JSON text is a valid TypeScript string, whatever the name holds.
      return replaceOnce(
        path,
        text,
        NAME_LINE,
        `export const APP_NAME = ${JSON.stringify(name.shown)};`,
      );
    case "README.md":
      return replaceOnce(path, text, FIRST_HEADING, `# ${name.shown}`);
    default:
      throw new Error(`The app's name is not written into "${path}".`);
  }
}

/** The text of `.plumbwell/project.json` in a new app (product specification, section 5.3). */
export function projectFile(templateVersion: string): string {
  return `${JSON.stringify({ template_version: templateVersion }, null, 2)}\n`;
}

function objectIn(path: string, text: string): Record<string, unknown> {
  const value: unknown = JSON.parse(text);
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error(`The template's "${path}" is not a JSON object.`);
  }
  return value as Record<string, unknown>;
}

function replaceOnce(path: string, text: string, place: RegExp, line: string): string {
  if (!place.test(text)) {
    throw new Error(`The template's "${path}" has no place for the app's name.`);
  }
  // A function, so that "$" in a name is not read as a pattern.
  return text.replace(place, () => line);
}
