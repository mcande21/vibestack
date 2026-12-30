// The registry of subcommands: one line per command, and nothing else.
// A change that adds a command adds its file under src/commands and its line here.
import { conventionsBuild } from "../conventions/commands.js";
import { designBuild, designInit } from "../design/commands.js";
import { guidesCheck } from "../guides/commands.js";
import type { Io } from "../io.js";
import type { Result } from "../result.js";
import { check } from "./check.js";
import { doctor } from "./doctor.js";

export interface Command {
  /** What a person types after `plumbwell`: "doctor", "secret set". */
  name: string;
  /** One line for --help. */
  summary: string;
  /**
   * The options of its own it takes; every command also takes the frame's, such as `--json`.
   * `scripts/skills` reads these as text, to hold what a skill tells an agent to type.
   */
  flags: readonly string[];
  /** Does the work and returns the result. The frame prints it and picks the exit code. */
  run(args: string[], io: Io): Promise<Result>;
}

export const COMMANDS: readonly Command[] = [
  doctor,
  check,
  designBuild,
  designInit,
  conventionsBuild,
  guidesCheck,
];
