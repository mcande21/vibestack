import type { Command } from "../src/commands/registry.js";
import type { Io } from "../src/io.js";
import type { Result } from "../src/result.js";

/** An Io that keeps what was written, one entry per line written. */
export function capture(env: Io["env"] = {}, isTerminal = false) {
  const out: string[] = [];
  const err: string[] = [];
  const io: Io = {
    stdout: (text) => {
      out.push(text);
    },
    stderr: (text) => {
      err.push(text);
    },
    isTerminal,
    env,
  };
  return { io, out, err };
}

/** A command that returns what it is given, or throws it when it is an Error. */
export function command(name: string, outcome: Result | Error, progress?: string): Command {
  return {
    name,
    summary: `Does ${name}`,
    flags: [],
    run: async (_args, io) => {
      if (progress !== undefined) io.stderr(progress);
      if (outcome instanceof Error) throw outcome;
      return outcome;
    },
  };
}

export { keyShaped } from "../../../scripts/harness/secrets.mjs";
