// What one check of `plumbwell doctor` is handed and what it gives back.
// A check decides from plain values; everything it learns about the machine comes through
// the Context, so a test can stand in for the machine with a plain object.
import type { Io } from "../io.js";

/** What happened when another program was run. `ran` is false when it could not be started. */
export interface ProgramOutcome {
  ran: boolean;
  /** The program's exit code. Meaningless when `ran` is false. */
  code: number;
  stdout: string;
}

/**
 * Everything a check may ask about the machine. There is deliberately no way to read the
 * state files' cache from here: a check works out its status now (decision record 0004).
 */
export interface Context {
  /** The folder of the Plumbwell app, or undefined when the command was not started inside one. */
  root: string | undefined;
  /** The settings the command was started with. A check may read names; it never prints a value. */
  env: Io["env"];
  /** Runs a program in the app's folder (or where the command was started) and waits for it. */
  runProgram(name: string, args: string[]): Promise<ProgramOutcome>;
  /** Whether a program of this name can be started here, without starting it. */
  isOnPath(name: string): Promise<boolean>;
  /** The text of a file, by its path from the app's folder. Undefined when it cannot be read. */
  readText(path: string): Promise<string | undefined>;
  /** The names of the files and folders directly in the app's folder. */
  listNames(): Promise<string[]>;
}

/** What a person must do, for a check that is `todo_human`. The check's id becomes the step. */
export interface HumanStep {
  /** The link the person needs, where there is one. */
  url?: string;
  /** The command to run once the person has done it. */
  then_run: string;
  /** The command that checks the person's step. */
  verify: string;
}

/**
 * What a check returns. `say` is one plain sentence. `next` is the command to run or, where
 * no command does it, one plain instruction; for `todo_human` it is what the person must do.
 * `warn` means "not known" or "worth telling": it never blocks, and it is never `ok`.
 */
export type CheckResult =
  | { status: "ok"; say: string }
  | { status: "todo_auto"; say: string; next: string }
  | { status: "todo_human"; say: string; next: HumanStep }
  | { status: "warn"; say: string; next?: string };

export function okCheck(say: string): CheckResult {
  return { status: "ok", say };
}

export function todoAuto(say: string, next: string): CheckResult {
  return { status: "todo_auto", say, next };
}

/** `id` is the check's own id: once the person is done, that one check is run to verify. */
export function todoHuman(id: string, say: string, url?: string): CheckResult {
  const next: HumanStep = { then_run: "plumbwell doctor", verify: `plumbwell doctor --only ${id}` };
  if (url !== undefined) next.url = url;
  return { status: "todo_human", say, next };
}

export function warn(say: string, next?: string): CheckResult {
  return next === undefined ? { status: "warn", say } : { status: "warn", say, next };
}
