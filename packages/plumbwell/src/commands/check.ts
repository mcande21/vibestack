// `plumbwell check`: holds the app to its rules. The parts are in src/checks.
import { CannotKnow } from "../checks/check.js";
import { inputFor } from "../checks/edge.js";
import { CHECKS } from "../checks/registry.js";
import { parseCheckArgs, runChecks } from "../checks/run.js";
import { failed } from "../result.js";
import type { Command } from "./registry.js";

export const check: Command = {
  name: "check",
  summary: "Hold the app to its rules and say how to fix each fault (or one check by name)",
  flags: ["--staged", "--fast", "--small-fix", "--files"],
  run: async (args, io) => {
    const options = parseCheckArgs(args, CHECKS);
    if ("status" in options) return options;
    try {
      return await runChecks(CHECKS, options, await inputFor(io, options), io);
    } catch (err) {
      if (!(err instanceof CannotKnow)) throw err;
      return failed("checks_not_run", `The checks could not be run, because ${err.message}.`);
    }
  },
};
