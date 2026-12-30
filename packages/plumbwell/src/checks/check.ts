// What one check of `plumbwell check` is handed and what it gives back. A check decides from the
// files it is shown; it never reads the disk or runs a program itself, so a test can stand in for
// the app with plain text. It fails closed: what cannot be known is never reported as held.
import type { ProgramOutcome } from "../programs.js";

/** One fault, written for the agent that will fix it (product specification, section 7.6). */
export interface Failure {
  /** The id of the rule that is broken. Left out only where no rule file covers the fault. */
  rule?: string;
  where: { path: string; line?: number };
  /** One plain sentence a person could also read. */
  what: string;
  /** The exact fix. It does not repeat the command to run again: `rerun` has it. */
  fix: string;
}

/** Something that could not be looked at, and why. */
export interface NotRun {
  check: string;
  why: string;
}

/** Thrown by a check that cannot find out. It is then listed as not run, and does not pass. */
export class CannotKnow extends Error {}

export interface CheckInput {
  /** Every file of the app Git keeps or would keep, from the app's folder, with "/" in the path. */
  files: readonly string[];
  /** The files Git already keeps, or is about to. */
  tracked: ReadonlySet<string>;
  /** The files changed since the last commit; with --staged, the ones about to be committed. */
  changed: readonly string[];
  /** The files the caller asked about. Undefined means the whole app. */
  only: ReadonlySet<string> | undefined;
  /** True when what is looked at is what is about to be committed. */
  staged: boolean;
  /** True when nothing slow may be done: no network. */
  fast: boolean;
  /** The agent says that what changed is a small fix. */
  smallFix: boolean;
  /** The file's text; undefined when it is not there. */
  read(path: string): Promise<string | undefined>;
  /** Runs a program in the app's folder. */
  runProgram(name: string, args: string[], timeoutMs: number): Promise<ProgramOutcome>;
}

export interface CheckOutcome {
  failures: Failure[];
  /** Parts that were left out. They do not fail the check, and are always said. */
  not_run?: string[];
}

export interface Check {
  /** What is typed after `plumbwell check`. */
  name: string;
  /** The ids of the rules it holds. A rule's `check` field names this check. */
  rules: readonly string[];
  /** True when, with --fast, it needs no network and takes under about two seconds. */
  fast: boolean;
  /** False for the checks no yes covers. */
  bypassable: boolean;
  run(input: CheckInput): Promise<CheckOutcome>;
}

/** Whether a fault in this file is one the caller asked about. */
export function isAsked(input: CheckInput, ...paths: string[]): boolean {
  return input.only === undefined || paths.some((path) => input.only?.has(path));
}

/** The line, counted from 1, that a position in a text is on. */
export function lineAt(text: string, index: number): number {
  let line = 1;
  for (let i = text.indexOf("\n"); i !== -1 && i < index; i = text.indexOf("\n", i + 1)) line += 1;
  return line;
}
