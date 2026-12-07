// From the checklist to the one result doctor returns: the top status, the single next step
// and the words a person reads. This module enforces "one next step" (product specification,
// section 5.4): the first check in order that needs something done decides the result.
import { failed, humanAction, ok, type Result } from "../result.js";
import type { HumanStep } from "./check.js";
import type { CheckReport, ReportStatus } from "./order.js";
import { GROUPS } from "./registry.js";

/** The check that says whether this is a Plumbwell app. When it does not hold, doctor fails. */
export const PROJECT_CHECK_ID = "plumbwell_project";

const MARKS: Record<ReportStatus, string> = {
  ok: "done",
  todo_auto: "to do",
  todo_human: "needs you",
  warn: "look",
  skipped: "skipped",
  waiting: "waiting",
};

/**
 * The first check in order that needs something done. A warning never blocks, so it is the
 * next step only when nothing is left to do; skipped and waiting checks have no step of their own.
 */
export function nextOf(reports: readonly CheckReport[]): CheckReport | undefined {
  return (
    reports.find((report) => report.status === "todo_auto" || report.status === "todo_human") ??
    reports.find((report) => report.status === "warn" && report.next !== undefined)
  );
}

/** The result of the whole command. The frame prints it and takes the exit code from its status. */
export function documentOf(reports: readonly CheckReport[]): Result {
  const project = reports.find((report) => report.id === PROJECT_CHECK_ID);
  if (project !== undefined && project.status !== "ok" && project.status !== "warn") {
    return failed("not_a_plumbwell_app", project.say);
  }
  const checks = reports.map((report) => printable(report));
  const next = nextOf(reports);
  if (next !== undefined && next.status === "todo_human") {
    const step = next.next as HumanStep;
    return {
      ...humanAction({
        step: next.id,
        say: next.say,
        url: step.url,
        thenRun: step.then_run,
        verify: step.verify,
      }),
      checks,
    } as Result;
  }
  const command = typeof next?.next === "string" ? next.next : null;
  return ok({ say: checklist(reports), checks, next: command });
}

/** The checklist in plain words, group by group, ending with the one next step. */
export function checklist(reports: readonly CheckReport[]): string {
  const lines: string[] = [];
  for (const group of GROUPS) {
    const inGroup = reports.filter((report) => report.group === group);
    if (inGroup.length === 0) continue;
    lines.push(`${group[0]?.toUpperCase()}${group.slice(1)}`);
    for (const report of inGroup) {
      const detail = report.status === "ok" ? "" : ` ${report.say}`;
      lines.push(`  [${MARKS[report.status]}] ${report.label}.${detail}`);
    }
  }
  const next = nextOf(reports);
  lines.push("");
  if (next === undefined) {
    const unchecked = reports.some((r) => r.status !== "ok");
    lines.push(unchecked ? "Nothing to do next." : "Everything checked is in order.");
  } else if (typeof next.next === "string") {
    lines.push(`Next: ${next.next}`);
  } else {
    lines.push(`Next: ${next.say}`);
  }
  return lines.join("\n");
}

/** A report as the document shows it: a person's step is written with the contract's `then` key. */
function printable(report: CheckReport): Record<string, unknown> {
  if (report.next === undefined || typeof report.next === "string") return { ...report };
  const step: Record<string, unknown> = {};
  if (report.next.url !== undefined) step.url = report.next.url;
  // biome-ignore lint/suspicious/noThenProperty: the contract names this key (specification, 5.2), and its value is text.
  step.then = report.next.then_run;
  step.verify = report.next.verify;
  return { ...report, next: step };
}
