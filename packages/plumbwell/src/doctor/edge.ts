// The thin edge of doctor: the only module here that reads files or the clock, or asks for a
// program to be run. Checks ask it through the Context, and tests stand in for it.
import { access, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { delimiter, dirname, join, resolve } from "node:path";
import type { Io } from "../io.js";
import { runProgram as startProgram } from "../programs.js";
import type { Context } from "./check.js";
import { LOCAL_STATE_PATH, PROJECT_STATE_PATH } from "./state.js";

/** No program doctor runs should take this long. One that does is reported as not started. */
const PROGRAM_TIME_LIMIT_MS = 5000;

/** What the doctor command needs beyond what a check may ask. */
export interface Edge extends Context {
  /** The time now, as ISO text. */
  now(): string;
  /** Writes the machine's cache, and only where Git will not pick it up. */
  writeLocalState(text: string): Promise<void>;
}

/** The nearest folder at or above `start` that holds the project file. */
export async function findRoot(start: string): Promise<string | undefined> {
  let folder = resolve(start);
  for (;;) {
    if (await canReach(join(folder, PROJECT_STATE_PATH))) return folder;
    const parent = dirname(folder);
    if (parent === folder) return undefined;
    folder = parent;
  }
}

export async function edgeFor(io: Io): Promise<Edge> {
  const started = io.cwd ?? ".";
  const root = await findRoot(started);
  const base = root ?? resolve(started);
  const runProgram = (name: string, args: string[]) =>
    startProgram(name, args, { cwd: base, env: io.env, timeoutMs: PROGRAM_TIME_LIMIT_MS });
  return {
    root,
    env: io.env,
    runProgram,
    isOnPath: (name) => isOnPath(name, io.env),
    readText: async (path) => {
      try {
        return await readFile(join(base, path), "utf8");
      } catch {
        return undefined;
      }
    },
    listNames: async () => {
      try {
        return await readdir(base);
      } catch {
        return [];
      }
    },
    now: () => new Date().toISOString(),
    writeLocalState: async (text) => {
      // The cache is one machine's. If Git would keep it, it is not written at all.
      const ignored = await runProgram("git", ["check-ignore", "--quiet", LOCAL_STATE_PATH]);
      if (!ignored.ran || ignored.code !== 0) return;
      try {
        await mkdir(dirname(join(base, LOCAL_STATE_PATH)), { recursive: true });
        await writeFile(join(base, LOCAL_STATE_PATH), text, "utf8");
      } catch {
        // A cache that cannot be written is not a reason for doctor to fail.
      }
    },
  };
}

async function isOnPath(name: string, env: Io["env"]): Promise<boolean> {
  const folders = (env.PATH ?? env.Path ?? "").split(delimiter).filter((folder) => folder !== "");
  // Windows names the endings a program may have; elsewhere the name is the whole file name.
  const endings = env.PATHEXT === undefined ? [""] : ["", ...env.PATHEXT.split(";")];
  for (const folder of folders) {
    for (const ending of endings) {
      if (await canReach(join(folder, `${name}${ending}`))) return true;
    }
  }
  return false;
}

async function canReach(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}
