import { describe, expect, it } from "vitest";
import { type CheckResult, okCheck, todoAuto, todoHuman, warn } from "../../src/doctor/check.js";
import { checklist, documentOf, nextOf } from "../../src/doctor/document.js";
import { type CheckReport, runChecks } from "../../src/doctor/order.js";
import { checkResult, exitCodeOf } from "../../src/result.js";
import { check, machine } from "./stand-in.js";

async function reportsOf(outcomes: Record<string, CheckResult>): Promise<CheckReport[]> {
  const checks = Object.entries(outcomes).map(([id, outcome]) => check(id, outcome));
  return runChecks(checks, { quick: false }, machine());
}

// The payload's key, held as a value so that no object here is written with a `then` key.
const THEN = "then";

describe("documentOf", () => {
  it("is ok and exits 0 when every check holds", async () => {
    const result = documentOf(await reportsOf({ a: okCheck("A holds."), b: okCheck("B holds.") }));
    expect(exitCodeOf(checkResult(result))).toBe(0);
    expect(result).toMatchObject({
      status: "ok",
      next: null,
      checks: [
        { id: "a", group: "machine", label: "Label of a", status: "ok", say: "A holds." },
        { id: "b", status: "ok" },
      ],
    });
  });

  it("exits 10 with the payload of the first check a person must act on", async () => {
    const result = documentOf(
      await reportsOf({
        a: okCheck("."),
        b: todoHuman("b", "Sign in to the service.", "https://example.com/sign-in"),
        c: todoAuto("C is not done.", "plumbwell fix c"),
      }),
    );
    expect(exitCodeOf(checkResult(result))).toBe(10);
    expect(result).toMatchObject({
      status: "human_action_required",
      step: "b",
      say: "Sign in to the service.",
      url: "https://example.com/sign-in",
      [THEN]: "plumbwell doctor",
      verify: "plumbwell doctor --only b",
    });
    const checks = (result as unknown as { checks: Record<string, unknown>[] }).checks;
    expect(checks).toHaveLength(3);
    expect(checks[1]?.next).toEqual({
      url: "https://example.com/sign-in",
      [THEN]: "plumbwell doctor",
      verify: "plumbwell doctor --only b",
    });
  });

  it("exits 0 with the command to run when the first thing to do needs no person", async () => {
    const result = documentOf(
      await reportsOf({
        a: todoAuto("A is not done.", "plumbwell fix a"),
        b: todoHuman("b", "Sign in."),
        c: todoAuto("C is not done.", "plumbwell fix c"),
      }),
    );
    expect(exitCodeOf(checkResult(result))).toBe(0);
    expect(result).toMatchObject({ status: "ok", next: "plumbwell fix a" });
  });

  it("does not let a warning block or change the exit code", async () => {
    const onlyWarn = documentOf(
      await reportsOf({ a: warn("Not known.", "try this"), b: okCheck(".") }),
    );
    expect(exitCodeOf(checkResult(onlyWarn))).toBe(0);
    expect(onlyWarn).toMatchObject({ status: "ok", next: "try this" });
    const warnThenTodo = documentOf(
      await reportsOf({ a: warn("Not known.", "try this"), b: todoHuman("b", "Sign in.") }),
    );
    expect(exitCodeOf(checkResult(warnThenTodo))).toBe(10);
    expect(warnThenTodo).toMatchObject({ step: "b" });
  });

  it("fails with exit 1 and one sentence when this is not a Plumbwell app", async () => {
    const result = documentOf(
      await reportsOf({
        a: okCheck("."),
        plumbwell_project: todoAuto("This folder is not a Plumbwell app.", "make one"),
      }),
    );
    expect(exitCodeOf(checkResult(result))).toBe(1);
    expect(result).toEqual({
      status: "failed",
      code: "not_a_plumbwell_app",
      say: "This folder is not a Plumbwell app.",
    });
  });
});

describe("nextOf", () => {
  it("names only the earliest of several things that are not done", async () => {
    const reports = await reportsOf({
      a: okCheck("."),
      b: todoAuto("B.", "fix b"),
      c: todoAuto("C.", "fix c"),
      d: todoHuman("d", "D."),
    });
    expect(nextOf(reports)?.id).toBe("b");
    expect(nextOf(await reportsOf({ a: okCheck(".") }))).toBeUndefined();
  });
});

describe("checklist", () => {
  it("shows each group, each check's state and the one next step", async () => {
    const reports = await runChecks(
      [
        check("a"),
        check("b", todoAuto("B is not done.", "plumbwell fix b"), { group: "safety" }),
        check("c", okCheck("."), { group: "safety", needs: ["b"] }),
      ],
      { quick: false },
      machine(),
    );
    expect(checklist(reports)).toBe(
      [
        "Machine",
        "  [done] Label of a.",
        "Safety",
        "  [to do] Label of b. B is not done.",
        '  [waiting] Label of c. Not checked yet: it waits on "Label of b".',
        "",
        "Next: plumbwell fix b",
      ].join("\n"),
    );
  });

  it("says so when everything is in order", async () => {
    expect(checklist(await reportsOf({ a: okCheck(".") }))).toContain(
      "Everything checked is in order.",
    );
  });
});
