// Makes an app to try things in, always outside the repository, so that a test can never leave a
// file for Git to pick up. Used by the command loop and by the fresh-copy check of the template.
import { execFileSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, isAbsolute, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const TEMPLATE = join(ROOT, "templates", "default");

// Left behind by running the template in place. A fresh copy has none of them.
const NOT_COPIED = new Set(["node_modules", ".next", ".git", ".vercel", "next-env.d.ts"]);

/** Whether a file or folder of the template goes into a copy. Pure. @param {string} name */
export function isCopied(name) {
  if (NOT_COPIED.has(name) || name.endsWith(".tsbuildinfo")) return false;
  // A settings file may hold a secret. Only the example, which holds names, is copied.
  return name === ".env.example" || (name !== ".env" && !name.startsWith(".env."));
}

/** Whether `path` is the folder `root` or under it. Pure. @param {string} path @param {string} root */
export function isInside(path, root) {
  const way = relative(root, path);
  return way === "" || (!isAbsolute(way) && way.split(/[\\/]/)[0] !== "..");
}

/**
 * @param {{
 *   empty?: boolean,        only a bare package.json, in place of the template
 *   git?: boolean,          start a history with one commit
 *   linkModules?: boolean,  use the node_modules of the template installed in place (read only)
 * }} [options]
 * @returns {{ path: string, remove: () => void }}
 */
export function makeScratchApp(options = {}) {
  // The real path: on macOS the temporary folder is itself a link.
  const parent = realpathSync(tmpdir());
  if (isInside(parent, realpathSync(ROOT))) {
    throw new Error(
      `The temporary folder ${parent} is inside the repository. Set TMPDIR elsewhere.`,
    );
  }
  const modules = join(TEMPLATE, "node_modules");
  if (options.linkModules && !existsSync(modules)) {
    throw new Error("The template is not installed in place. Run: npm ci in templates/default");
  }
  const path = mkdtempSync(join(parent, "plumbwell-scratch-"));
  const remove = () => rmSync(path, { recursive: true, force: true });
  try {
    if (options.empty) {
      writeFileSync(join(path, "package.json"), '{ "name": "scratch", "private": true }\n');
    } else {
      cpSync(TEMPLATE, path, {
        recursive: true,
        filter: (from) => from === TEMPLATE || isCopied(basename(from)),
      });
    }
    // Links are removed as links: `remove` never reaches into the template.
    if (options.linkModules) symlinkSync(modules, join(path, "node_modules"), "junction");
    if (options.git) {
      const git = (/** @type {string[]} */ ...args) =>
        execFileSync("git", args, {
          cwd: path,
          stdio: "ignore",
          env: { ...process.env, ...GIT_IDENTITY },
        });
      git("init", "--quiet");
      git("add", "--all");
      git("commit", "--quiet", "--message", "Start");
    }
  } catch (error) {
    remove();
    throw error;
  }
  return { path, remove };
}

/** Settings that give Git a made-up person and none of this machine's own configuration. */
export const GIT_IDENTITY = {
  GIT_CONFIG_NOSYSTEM: "1",
  GIT_CONFIG_GLOBAL: process.platform === "win32" ? "NUL" : "/dev/null",
  GIT_CONFIG_COUNT: "3",
  GIT_CONFIG_KEY_0: "user.name",
  GIT_CONFIG_VALUE_0: "Scratch",
  GIT_CONFIG_KEY_1: "user.email",
  // An address in a name reserved for examples.
  GIT_CONFIG_VALUE_1: ["scratch", "example.invalid"].join("@"),
  GIT_CONFIG_KEY_2: "commit.gpgsign",
  GIT_CONFIG_VALUE_2: "false",
};
