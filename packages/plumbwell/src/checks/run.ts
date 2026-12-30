// What `plumbwell check` does, given the checks and what they look at. Every check asked for is run
// even when one fails. Each fault is printed for the agent on standard error, and is in the result
// as data; the result's own sentence stays one thing to do.
import type { Io } from "../io.js";
import { type FailedResult, failed, ok, type Result } from "../result.js";
import { CannotKnow, type Check, type CheckInput, type Failure, type NotRun } from "./check.js";

export interface CheckOptions {
  /** The one check asked for, or undefined for all of them. */
  name: string | undefined;
  staged: boolean;
  fast: boolean;
  smallFix: boolean;
  files: string[] | undefined;
}

const TAKES = "It takes --staged, --fast, --small-fix, --files <paths> and --json.";

export function parseCheckArgs(
  args: readonly string[],
  checks: readonly Check[],
): CheckOptions | FailedResult {
  const options: CheckOptions = {
    name: undefined,
    staged: false,
    fast: false,
    smallFix: false,
    files: undefined,
  };
  for (const arg of args) {
    if (arg === "--staged") options.staged = true;
    else if (arg === "--fast") options.fast = true;
    else if (arg === "--small-fix") options.smallFix = true;
    else if (arg === "--files") options.files = [];
    else if (arg.startsWith("-")) {
      return failed("unknown_option", `"plumbwell check" does not know "${arg}". ${TAKES}`);
    } else if (options.files !== undefined) options.files.push(arg);
    else if (options.name === undefined && checks.some(({ name }) => name === arg)) {
      options.name = arg;
    } else {
      return failed(
        "unknown_check",
        `There is no check named "${arg}". The checks are: ${checks.map(({ name }) => name).join(", ")}.`,
      );
    }
  }
  if (options.files?.length === 0) {
    return failed("missing_value", 'The option "--files" needs at least one path after it.');
  }
  return options;
}

const REFERENCES = ".agents/skills/plumb-conventions/references";

/** A fault as the result gives it: what the check found, and what every fault carries. */
export interface PrintedFailure extends Omit<Failure, "rule"> {
  check: string;
  rule: string | null;
  rerun: string;
  read: string | null;
}

export function completed(check: string, failure: Failure): PrintedFailure {
  const { rule, where, what, fix } = failure;
  return {
    check,
    rule: rule ?? null,
    where,
    what,
    fix,
    rerun: `plumbwell check ${check}`,
    read: rule === undefined ? null : `${REFERENCES}/${rule}.md`,
  };
}

/** A fault as text, in the one form every check uses. */
export function failureText(failure: PrintedFailure): string {
  const { where } = failure;
  const again = /[.!?]$/.test(failure.fix) ? failure.fix : `${failure.fix}.`;
  const lines = [
    `check: ${failure.rule ?? failure.check}  FAILED`,
    `where: ${where.path}${where.line === undefined ? "" : `, line ${where.line}`}`,
    `what:  ${failure.what}`,
    `fix:   ${again} Then run: ${failure.rerun}`,
  ];
  if (failure.read !== null) lines.push(`read:  ${failure.read}`);
  return lines.join("\n");
}

const count = (n: number, one: string, many: string) => (n === 1 ? `1 ${one}` : `${n} ${many}`);

export async function runChecks(
  checks: readonly Check[],
  options: CheckOptions,
  input: CheckInput,
  io: Io,
): Promise<Result> {
  const chosen = checks.filter(
    (check) =>
      (options.name === undefined || check.name === options.name) && (!options.fast || check.fast),
  );
  const failures: PrintedFailure[] = [];
  const blocked: NotRun[] = [];
  const parts: NotRun[] = [];
  for (const check of chosen) {
    try {
      const outcome = await check.run(input);
      failures.push(...outcome.failures.map((failure) => completed(check.name, failure)));
      parts.push(...(outcome.not_run ?? []).map((why) => ({ check: check.name, why })));
    } catch (err) {
      if (!(err instanceof CannotKnow)) throw err;
      blocked.push({ check: check.name, why: `It could not be run, because ${err.message}.` });
    }
  }
  for (const failure of failures) io.stderr(`${failureText(failure)}\n`);
  for (const { check, why } of [...blocked, ...parts]) io.stderr(`${check}: ${why}`);
  return resultOf(chosen, failures, blocked, parts);
}

function resultOf(
  chosen: readonly Check[],
  failures: PrintedFailure[],
  blocked: NotRun[],
  parts: NotRun[],
): Result {
  const not_run = [...blocked, ...parts];
  if (failures.length > 0) {
    const names = [...new Set(failures.map(({ check }) => check))];
    return Object.assign(
      failed(
        "checks",
        `${count(failures.length, "problem was", "problems were")} found by: ${names.join(", ")}. Fix each as it says, then run the check again.`,
      ),
      { failures, not_run },
    );
  }
  const first = blocked[0];
  if (first !== undefined) {
    return Object.assign(
      failed("checks_not_run", `Nothing is known yet. ${first.check}: ${first.why}`),
      {
        failures,
        not_run,
      },
    );
  }
  const names = chosen.map(({ name }) => name);
  const left =
    parts.length === 0 ? "" : ` One part was left out: ${parts.map(({ why }) => why).join(" ")}`;
  return ok({
    say: `${names.length === 1 ? `The check "${names[0]}" held` : `Every check held: ${names.join(", ")}`}.${left}`,
    checks: names,
    not_run,
  });
}
