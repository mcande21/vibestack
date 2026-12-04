import { describe, expect, it } from "vitest";
import {
  checkResult,
  EXIT_FAILED,
  EXIT_HUMAN_ACTION,
  EXIT_OK,
  exitCodeOf,
  failed,
  humanAction,
  ok,
} from "../src/result.js";

// The payload's key, held as a value so that no object here is written with a `then` key.
const THEN = "then";

const full = {
  step: "create_supabase_account",
  say: "Open the link and make a Supabase account.",
  url: "https://supabase.com/dashboard",
  thenRun: "plumbwell setup",
  verify: "plumbwell doctor",
};

describe("results", () => {
  it("gives each shape its exit code", () => {
    expect(exitCodeOf(ok())).toBe(EXIT_OK);
    expect(exitCodeOf(failed("not_linked", "The app is not linked."))).toBe(EXIT_FAILED);
    expect(exitCodeOf(humanAction(full))).toBe(EXIT_HUMAN_ACTION);
    expect([EXIT_OK, EXIT_FAILED, EXIT_HUMAN_ACTION]).toEqual([0, 1, 10]);
  });

  it("keeps a command's own keys in an ok result", () => {
    expect(ok({ checks_passed: 3 })).toEqual({ status: "ok", checks_passed: 3 });
  });
});

describe("the human-action payload", () => {
  it("holds every key that applies", () => {
    const { thenRun, ...others } = full;
    expect(humanAction(full)).toEqual({
      status: "human_action_required",
      ...others,
      [THEN]: thenRun,
    });
  });

  it("leaves out url and verify when there are none", () => {
    const payload = humanAction({ step: "s", say: "Do it.", thenRun: "plumbwell setup" });
    expect(Object.keys(payload)).toEqual(["status", "step", "say", "then"]);
  });

  it.each([
    ["say", "say"],
    ["thenRun", THEN],
    ["step", "step"],
  ] as const)("refuses a missing %s", (key, named) => {
    expect(() => humanAction({ ...full, [key]: undefined } as never)).toThrow(`"${named}"`);
    expect(() => humanAction({ ...full, [key]: "  " })).toThrow(`"${named}"`);
  });
});

describe("checkResult", () => {
  it("refuses what the contract does not allow", () => {
    expect(() => checkResult(undefined)).toThrow();
    expect(() => checkResult({ status: "done" })).toThrow("unknown status");
    expect(() => checkResult({ status: "failed", say: "It failed." })).toThrow("code");
    expect(() => checkResult({ status: "human_action_required", step: "s", say: "x" })).toThrow(
      THEN,
    );
  });
});
