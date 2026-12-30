// `plumbwell doctor`: works out what is true now and names the one thing to do next.
// The parts are in src/doctor; this file reads the options and joins them together.

import { checklist, documentOf } from "../doctor/document.js";
import { type Edge, edgeFor } from "../doctor/edge.js";
import { orderChecks, runChecks, selectOnly } from "../doctor/order.js";
import type { Check } from "../doctor/registry.js";
import { CHECKS } from "../doctor/registry.js";
import { LOCAL_STATE_PATH, mergeStateText } from "../doctor/state.js";
import { type FailedResult, failed, type Result } from "../result.js";
import type { Command } from "./registry.js";

export interface DoctorOptions {
  quick: boolean;
  only: string | undefined;
}

/** Reads doctor's own options. An option it does not know is a failure, not something to ignore. */
export function parseDoctorArgs(args: readonly string[]): DoctorOptions | FailedResult {
  const options: DoctorOptions = { quick: false, only: undefined };
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index] ?? "";
    if (arg === "--quick") {
      options.quick = true;
    } else if (arg === "--only" || arg.startsWith("--only=")) {
      const value = arg === "--only" ? args[++index] : arg.slice("--only=".length);
      if (value === undefined || value === "" || value.startsWith("-")) {
        return failed(
          "missing_value",
          'The option "--only" needs the id of a check, as in "plumbwell doctor --only node_version".',
        );
      }
      options.only = value;
    } else {
      return failed(
        "unknown_option",
        `"plumbwell doctor" does not know "${arg}". It takes --quick, --only <id> and --json.`,
      );
    }
  }
  return options;
}

/** Doctor over any list of checks and any machine, so that a test can stand in for both. */
export async function runDoctor(
  args: readonly string[],
  edge: Edge,
  checks: readonly Check[] = CHECKS,
  progress: (text: string) => void = () => {},
): Promise<Result> {
  const options = parseDoctorArgs(args);
  if ("status" in options) return options;
  const ordered = orderChecks(checks);
  const chosen = options.only === undefined ? ordered : selectOnly(ordered, options.only);
  if (chosen === undefined) {
    return failed(
      "unknown_check",
      `Doctor has no check named "${options.only}". Run "plumbwell doctor --json" to see the id of every check.`,
    );
  }
  const reports = await runChecks(chosen, { quick: options.quick }, edge);
  const result = documentOf(reports);
  if (edge.root !== undefined && result.status !== "failed") {
    const last_doctor = {
      at: edge.now(),
      status: result.status,
      checks: reports.map(({ id, status }) => ({ id, status })),
    };
    await edge.writeLocalState(
      mergeStateText(await edge.readText(LOCAL_STATE_PATH), { last_doctor }),
    );
  }
  // When a person must act, the frame prints only that one step; the checklist is progress.
  if (result.status === "human_action_required") progress(checklist(reports));
  return result;
}

export const doctor: Command = {
  name: "doctor",
  summary: "Check what is set up and name the one thing to do next",
  flags: ["--quick", "--only"],
  run: async (args, io) => runDoctor(args, await edgeFor(io), CHECKS, io.stderr),
};
