// The two design commands as the registry takes them. The thin edge of the design code: the
// only module here that reads and writes files.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import type { Command } from "../commands/registry.js";
import type { Io } from "../io.js";
import { type AppFiles, runBuild, runInit } from "./run.js";

/** The files of the app in the folder the command was started in. */
function filesFor(io: Io): AppFiles {
  const root = resolve(io.cwd ?? ".");
  return {
    read: async (path) => {
      try {
        return await readFile(resolve(root, path), "utf8");
      } catch {
        return undefined;
      }
    },
    write: async (path, text) => {
      const target = resolve(root, path);
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, text, "utf8");
    },
  };
}

export const designBuild: Command = {
  name: "design build",
  summary:
    "Writes the theme from DESIGN.md into the stylesheet; --check only says whether it is up to date",
  run: (args, io) => runBuild(args, io, filesFor(io)),
};

export const designInit: Command = {
  name: "design init",
  summary:
    "Writes DESIGN.md from --name, --audience, --tone and --colour (each may be left out), then builds the theme; --yes replaces a look already chosen",
  run: (args, io) => runInit(args, io, filesFor(io)),
};
