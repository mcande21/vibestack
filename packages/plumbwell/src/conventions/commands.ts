// `plumbwell conventions build` as the registry takes it. The thin edge of the conventions
// code: the only module here that reads, writes and removes files.
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import type { Command } from "../commands/registry.js";
import type { Io } from "../io.js";
import { type ConventionFiles, runConventionsBuild } from "./run.js";

/** The files of the app in the folder the command was started in. */
export function conventionFilesIn(folder: string): ConventionFiles {
  const root = resolve(folder);
  return {
    read: async (path) => {
      try {
        return await readFile(resolve(root, path), "utf8");
      } catch {
        return undefined;
      }
    },
    list: async (path) => {
      try {
        const entries = await readdir(resolve(root, path), { withFileTypes: true });
        return entries.filter((entry) => entry.isFile()).map((entry) => entry.name);
      } catch {
        return [];
      }
    },
    write: async (path, text) => {
      const target = resolve(root, path);
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, text, "utf8");
    },
    remove: (path) => rm(resolve(root, path), { force: true }),
  };
}

export const conventionsBuild: Command = {
  name: "conventions build",
  summary: "Write the app's conventions from its rule files (--check only compares)",
  flags: ["--check"],
  run: (args, io: Io) => runConventionsBuild(args, io, conventionFilesIn(io.cwd ?? ".")),
};
