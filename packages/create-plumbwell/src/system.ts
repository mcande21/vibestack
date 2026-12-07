// The machine, as the scaffold sees it: the folder it was started in, other programs, the
// files, and the person at the terminal. Handed in, so that every decision can be tested with
// a stand-in. `realSystem` is the only place these touch the real machine.
import { existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";
import type { AppName } from "./app-name.js";
import { copyTemplate } from "./copy.js";
import { programRunner, type RunProgram } from "./programs.js";
import { VERSION } from "./version.js";

export interface System {
  /** The folder the command was started in. */
  cwd: string;
  /** As `process.version` gives it. */
  nodeVersion: string;
  run: RunProgram;
  /** Asks the person one question. Called only when there is a terminal. */
  ask(question: string): Promise<string>;
  /** The names in a folder, or undefined when it is not there. */
  list(folder: string): string[] | undefined;
  exists(path: string): boolean;
  /** Copies the template into the folder with the app's name in it. */
  copyTemplate(target: string, name: AppName): void;
}

export function realSystem(process: NodeJS.Process): System {
  // From dist/system.js to the package's own folder, where the build puts the template.
  const template = join(dirname(fileURLToPath(import.meta.url)), "..", "template");
  return {
    cwd: process.cwd(),
    nodeVersion: process.version,
    run: programRunner(process.env, process.platform),
    ask: async (question) => {
      // The question goes to standard error: standard output is kept for the result.
      const lines = createInterface({ input: process.stdin, output: process.stderr });
      try {
        return await lines.question(question);
      } finally {
        lines.close();
      }
    },
    list: (folder) => (existsSync(folder) ? readdirSync(folder) : undefined),
    exists: (path) => existsSync(path),
    copyTemplate: (target, name) => copyTemplate(template, target, name, VERSION),
  };
}
