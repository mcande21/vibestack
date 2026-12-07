// The machine, as the scaffold sees it: the folder it was started in, other programs, the
// files, and the person at the terminal. Handed in, so that every decision can be tested with
// a stand-in. `realSystem` is the only place these touch the real machine.
import { existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { createInterface, type Interface } from "node:readline";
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
  /** Lets go of the terminal, so that the process can end. */
  close(): void;
}

export function realSystem(process: NodeJS.Process): System {
  // From dist/system.js to the package's own folder, where the build puts the template.
  const template = join(dirname(fileURLToPath(import.meta.url)), "..", "template");
  let reader: Interface | undefined;
  let ended = false;
  const typed: string[] = [];
  const waiting: Array<(line: string) => void> = [];
  return {
    cwd: process.cwd(),
    nodeVersion: process.version,
    run: programRunner(process.env, process.platform),
    ask: (question) => {
      const { stdin, stderr } = process;
      // One reader for the whole run, and every line kept until it is asked for: a second
      // reader would lose the lines the first had already taken in, as when text is pasted.
      if (reader === undefined) {
        reader = createInterface({ input: stdin });
        reader.on("line", (line) => {
          const next = waiting.shift();
          if (next === undefined) typed.push(line);
          else next(line);
        });
        reader.on("close", () => {
          ended = true;
          for (const next of waiting.splice(0)) next("");
        });
      }
      // The question goes to standard error: standard output is kept for the result.
      stderr.write(question);
      const line = typed.shift();
      if (line !== undefined) return Promise.resolve(line);
      // No more input is no answer, never a wait.
      if (ended) return Promise.resolve("");
      return new Promise((resolve) => {
        waiting.push(resolve);
      });
    },
    close: () => reader?.close(),
    list: (folder) => (existsSync(folder) ? readdirSync(folder) : undefined),
    exists: (path) => existsSync(path),
    copyTemplate: (target, name) => copyTemplate(template, target, name, VERSION),
  };
}
