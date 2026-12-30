import { describe, expect, it } from "vitest";
import { CannotKnow, type Check, type CheckOutcome } from "../../src/checks/check.js";
import { CHECKS } from "../../src/checks/registry.js";
import { type CheckOptions, parseCheckArgs, runChecks } from "../../src/checks/run.js";
import { capture } from "../helpers.js";
import { appOf } from "./fixtures.js";

const every: CheckOptions = {
  name: undefined,
  staged: false,
  fast: false,
  smallFix: false,
  files: undefined,
};

function checkOf(name: string, outcome: CheckOutcome | Error, fast = true): Check {
  return {
    name,
    rules: [],
    fast,
    bypassable: true,
    run: async () => {
      if (outcome instanceof Error) throw outcome;
      return outcome;
    },
  };
}

const holds = checkOf("holds", { failures: [] });
const fails = checkOf("access-rules", {
  failures: [
    {
      rule: "data-rls-on-every-table",
      where: { path: "supabase/migrations/1_a.sql", line: 1 },
      what: "The table is open.",
      fix: "Lock it",
    },
  ],
});

describe("what a failure looks like", () => {
  it("is five lines for an agent to act on, and the same as data", async () => {
    const { io, err } = capture();
    const result = await runChecks([fails], every, appOf({}), io);
    expect(err).toEqual([
      [
        "check: data-rls-on-every-table  FAILED",
        "where: supabase/migrations/1_a.sql, line 1",
        "what:  The table is open.",
        "fix:   Lock it. Then run: plumbwell check access-rules",
        "read:  .agents/skills/plumb-conventions/references/data-rls-on-every-table.md\n",
      ].join("\n"),
    ]);
    expect(result).toEqual({
      status: "failed",
      code: "checks",
      say: "1 problem was found by: access-rules. Fix each as it says, then run the check again.",
      failures: [
        {
          check: "access-rules",
          rule: "data-rls-on-every-table",
          where: { path: "supabase/migrations/1_a.sql", line: 1 },
          what: "The table is open.",
          fix: "Lock it",
          rerun: "plumbwell check access-rules",
          read: ".agents/skills/plumb-conventions/references/data-rls-on-every-table.md",
        },
      ],
      not_run: [],
    });
  });

  it("names no rule file where no rule covers the fault", async () => {
    const plain = checkOf("generated", {
      failures: [{ where: { path: "docs/conventions.md" }, what: "It is old.", fix: "Build it." }],
    });
    const { io, err } = capture();
    const result = await runChecks([plain], every, appOf({}), io);
    expect(result).toMatchObject({ failures: [{ rule: null, read: null }] });
    expect(err[0]).toContain("check: generated  FAILED\nwhere: docs/conventions.md\n");
    expect(err[0]).not.toContain("read:");
  });
});

describe("running several", () => {
  const blind = checkOf("blind", new CannotKnow("Git did not answer"));

  it("runs every check when one fails, and when one cannot be run", async () => {
    const other = checkOf("other", {
      failures: [{ where: { path: "a" }, what: "Bad.", fix: "Mend it." }],
    });
    const result = await runChecks([fails, blind, other], every, appOf({}), capture().io);
    expect(result).toMatchObject({
      failures: [{ check: "access-rules" }, { check: "other" }],
      not_run: [{ check: "blind", why: "It could not be run, because Git did not answer." }],
    });
  });

  it("does not pass when a check could not be run", async () => {
    const result = await runChecks([holds, blind], every, appOf({}), capture().io);
    expect(result).toMatchObject({ status: "failed", code: "checks_not_run", failures: [] });
  });

  it("passes with a part left out, and says so", async () => {
    const partly = checkOf("partly", { failures: [], not_run: ["Half of it was not looked at."] });
    const result = await runChecks([holds, partly], every, appOf({}), capture().io);
    expect(result).toEqual({
      status: "ok",
      say: "Every check held: holds, partly. One part was left out: Half of it was not looked at.",
      checks: ["holds", "partly"],
      not_run: [{ check: "partly", why: "Half of it was not looked at." }],
    });
  });

  it("lets a fault of its own through, and never calls it a pass", async () => {
    const bug = checkOf("bug", new TypeError("x"));
    await expect(runChecks([bug], every, appOf({}), capture().io)).rejects.toThrow(TypeError);
  });

  it("runs one by name, and with --fast leaves the slow ones out", async () => {
    const slow = checkOf("slow", new CannotKnow("it is slow"), false);
    const one = await runChecks(
      [slow, holds],
      { ...every, name: "holds" },
      appOf({}),
      capture().io,
    );
    expect(one).toMatchObject({ status: "ok", checks: ["holds"] });
    const fast = await runChecks([slow, holds], { ...every, fast: true }, appOf({}), capture().io);
    expect(fast).toMatchObject({ status: "ok", checks: ["holds"] });
  });
});

describe("the arguments", () => {
  it("are a name, the options, and the paths after --files", () => {
    expect(parseCheckArgs([], CHECKS)).toEqual(every);
    expect(parseCheckArgs(["secrets", "--staged", "--fast", "--small-fix"], CHECKS)).toEqual({
      name: "secrets",
      staged: true,
      fast: true,
      smallFix: true,
      files: undefined,
    });
    expect(parseCheckArgs(["--files", "a.ts", "secrets", "--fast"], CHECKS)).toMatchObject({
      name: undefined,
      fast: true,
      files: ["a.ts", "secrets"],
    });
  });

  it("are refused in words when they are wrong", () => {
    expect(parseCheckArgs(["nope"], CHECKS)).toMatchObject({
      code: "unknown_check",
      say: expect.stringContaining("secrets, access-rules, boundary"),
    });
    expect(parseCheckArgs(["--nope"], CHECKS)).toMatchObject({ code: "unknown_option" });
    expect(parseCheckArgs(["--files"], CHECKS)).toMatchObject({ code: "missing_value" });
  });
});

it("no yes covers the secret scan or the access rules", () => {
  expect(CHECKS.filter(({ bypassable }) => !bypassable).map(({ name }) => name)).toEqual([
    "secrets",
    "access-rules",
  ]);
});
