// The order doctor's checks run in, which of them run, and what is reported for the ones
// that do not. This module enforces two rules of the doctor capability: a check whose
// dependency does not hold is never run and never `ok`, and `--quick` makes no network call.
import type { CheckResult, Context, HumanStep } from "./check.js";
import type { Check, Group } from "./registry.js";

export type ReportStatus = CheckResult["status"] | "skipped" | "waiting";

/** One line of the checklist, as it is printed in the document. Keys are snake_case. */
export interface CheckReport {
  id: string;
  group: Group;
  label: string;
  status: ReportStatus;
  say: string;
  next?: string | HumanStep;
  /** The id of the check this one waits on, when the status is `waiting`. */
  waits_on?: string;
}

/**
 * Orders checks so that each comes after everything it needs, keeping the registry's order
 * wherever `needs` allows. Throws on a circle, an unknown id in `needs` or an id used twice:
 * each is a mistake in the registry, and a unit test runs this over the real one.
 */
export function orderChecks(checks: readonly Check[]): Check[] {
  const ids = new Set<string>();
  for (const check of checks) {
    if (ids.has(check.id)) throw new Error(`Two checks have the id "${check.id}".`);
    ids.add(check.id);
  }
  for (const check of checks) {
    for (const need of check.needs) {
      if (!ids.has(need))
        throw new Error(`The check "${check.id}" needs "${need}", which is not registered.`);
    }
  }
  const ordered: Check[] = [];
  const placed = new Set<string>();
  while (ordered.length < checks.length) {
    const ready = checks.find(
      (check) => !placed.has(check.id) && check.needs.every((need) => placed.has(need)),
    );
    if (ready === undefined) {
      const stuck = checks.filter((check) => !placed.has(check.id)).map((check) => check.id);
      throw new Error(`These checks need each other in a circle: ${stuck.join(", ")}.`);
    }
    ordered.push(ready);
    placed.add(ready.id);
  }
  return ordered;
}

/** The check with this id and everything it needs, in the order given. Undefined for an unknown id. */
export function selectOnly(ordered: readonly Check[], id: string): Check[] | undefined {
  const byId = new Map(ordered.map((check) => [check.id, check]));
  if (!byId.has(id)) return undefined;
  const wanted = new Set<string>();
  const queue = [id];
  for (let next = queue.pop(); next !== undefined; next = queue.pop()) {
    if (wanted.has(next)) continue;
    wanted.add(next);
    queue.push(...(byId.get(next)?.needs ?? []));
  }
  return ordered.filter((check) => wanted.has(check.id));
}

/**
 * Runs the checks in the order given, which must be an order from `orderChecks`.
 * A check is run only when everything it needs is `ok`; otherwise it is `waiting`.
 * A dependency that was only warned about or skipped is not known to hold, so it counts as not `ok`.
 */
export async function runChecks(
  ordered: readonly Check[],
  options: { quick: boolean },
  context: Context,
): Promise<CheckReport[]> {
  const reports: CheckReport[] = [];
  const statusOf = new Map<string, ReportStatus>();
  const labelOf = new Map(ordered.map((check) => [check.id, check.label]));
  for (const check of ordered) {
    const base = { id: check.id, group: check.group, label: check.label };
    // A need that is not in this run (left out by --only's caller) is treated as not ok.
    const blocker = check.needs.find((need) => statusOf.get(need) !== "ok");
    let report: CheckReport;
    if (blocker !== undefined) {
      report = {
        ...base,
        status: "waiting",
        say: `Not checked yet: it waits on "${labelOf.get(blocker) ?? blocker}".`,
        waits_on: blocker,
      };
    } else if (options.quick && check.network) {
      report = {
        ...base,
        status: "skipped",
        say: 'Not checked in the quick form, because it needs the network. Run "plumbwell doctor" to check it.',
      };
    } else {
      report = { ...base, ...(await check.run(context)) };
    }
    statusOf.set(check.id, report.status);
    reports.push(report);
  }
  return reports;
}
