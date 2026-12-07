// A copy of packages/plumbwell/src/result.ts. Do not edit it here: change the original and run
// `pnpm --filter create-plumbwell contract:copy`. A test fails when the two differ.
// The three results a plumbwell command can give, and the exit code of each.
// This module enforces the agent contract (product specification, section 5.2):
// a subcommand returns a Result and the frame in cli.ts prints it and picks the exit code.
// A half-made result is a bug, so the builders and the check here throw.

export const EXIT_OK = 0;
export const EXIT_FAILED = 1;
export const EXIT_HUMAN_ACTION = 10;

/** What the command promised is true. Other keys are whatever the command documents, in snake_case. */
export interface OkResult {
  status: "ok";
  /** One plain sentence for a person. Printed when the command is run without --json. */
  say?: string;
  [key: string]: unknown;
}

export interface FailedResult {
  status: "failed";
  /** A stable snake_case name for the failure, for the agent to branch on. */
  code: string;
  /** One plain sentence: what happened and the one thing to do next. */
  say: string;
}

export interface HumanActionResult {
  status: "human_action_required";
  /** The step the command stopped at. */
  step: string;
  /** What to tell the person: one action. */
  say: string;
  /** The link the person needs, where there is one. */
  url?: string;
  /** The command to run once the person has done it. Text, so a result is never taken for a promise. */
  then: string;
  /** The command that checks the person's step, where there is one. */
  verify?: string;
}

export type Result = OkResult | FailedResult | HumanActionResult;

export interface HumanActionInput {
  step: string;
  say: string;
  /** Becomes the payload's `then`. Named otherwise here so that no caller writes a `then` key. */
  thenRun: string;
  url?: string | undefined;
  verify?: string | undefined;
}

export function ok(details: Record<string, unknown> = {}): OkResult {
  // Status first for a reader of the document; last too, so that no detail can replace it.
  return Object.assign({ status: "ok" as const }, details, { status: "ok" as const });
}

export function failed(code: string, say: string): FailedResult {
  return checkResult({ status: "failed", code, say }) as FailedResult;
}

/** Builds the payload of exit 10. Throws when `step`, `say` or `thenRun` is missing or empty: that is a bug. */
export function humanAction(input: HumanActionInput): HumanActionResult {
  const payload: Record<string, unknown> = {
    status: "human_action_required",
    step: input.step,
    say: input.say,
  };
  if (input.url !== undefined) payload.url = input.url;
  // biome-ignore lint/suspicious/noThenProperty: the contract names this key (specification, 5.2), and its value is text, not a function.
  payload.then = input.thenRun;
  if (input.verify !== undefined) payload.verify = input.verify;
  return checkResult(payload) as HumanActionResult;
}

/**
 * Checks the shape of what a command returned, once, where it enters the frame.
 * Throws on a result the contract does not allow, so that it is never printed.
 */
export function checkResult(value: unknown): Result {
  if (typeof value !== "object" || value === null) {
    throw new Error("A command must return a result object.");
  }
  const result = value as Record<string, unknown>;
  switch (result.status) {
    case "ok":
      requireText(result, "ok", [], ["say"]);
      break;
    case "failed":
      requireText(result, "failed", ["code", "say"], []);
      break;
    case "human_action_required":
      requireText(result, "human_action_required", ["step", "say", "then"], ["url", "verify"]);
      break;
    default:
      throw new Error(`A result has an unknown status: ${String(result.status)}.`);
  }
  return result as unknown as Result;
}

export function exitCodeOf(result: Result): number {
  if (result.status === "ok") return EXIT_OK;
  if (result.status === "human_action_required") return EXIT_HUMAN_ACTION;
  return EXIT_FAILED;
}

function requireText(
  result: Record<string, unknown>,
  status: string,
  required: string[],
  optional: string[],
): void {
  for (const key of required) {
    const value = result[key];
    if (typeof value !== "string" || value.trim() === "") {
      throw new Error(`A "${status}" result must have "${key}".`);
    }
  }
  for (const key of optional) {
    const value = result[key];
    if (value !== undefined && (typeof value !== "string" || value.trim() === "")) {
      throw new Error(`In a "${status}" result, "${key}" must be text when it is given.`);
    }
  }
}
