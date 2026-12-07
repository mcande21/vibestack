import { describe, expect, it } from "vitest";
import { okCheck, todoAuto, todoHuman, warn } from "../../src/doctor/check.js";
import { orderChecks, runChecks, selectOnly } from "../../src/doctor/order.js";
import { CHECKS } from "../../src/doctor/registry.js";
import { check, machine } from "./stand-in.js";

const ids = (checks: readonly { id: string }[]) => checks.map((c) => c.id);

describe("orderChecks", () => {
  it("puts a check after what it needs and keeps the registry's order otherwise", () => {
    const ordered = orderChecks([
      check("c", okCheck("."), { needs: ["b"] }),
      check("a"),
      check("b", okCheck("."), { needs: ["a"] }),
      check("d"),
    ]);
    expect(ids(ordered)).toEqual(["a", "b", "c", "d"]);
  });

  it("refuses a circle, an unknown need and an id used twice", () => {
    expect(() =>
      orderChecks([
        check("a", okCheck("."), { needs: ["b"] }),
        check("b", okCheck("."), { needs: ["a"] }),
      ]),
    ).toThrow(/circle: a, b/);
    expect(() => orderChecks([check("a", okCheck("."), { needs: ["nope"] })])).toThrow(/nope/);
    expect(() => orderChecks([check("a"), check("a")])).toThrow(/Two checks/);
  });

  it("orders the registry as it ships, with snake_case ids", () => {
    const ordered = orderChecks(CHECKS);
    expect(ordered).toHaveLength(CHECKS.length);
    for (const one of CHECKS) expect(one.id).toMatch(/^[a-z]+(_[a-z]+)*$/);
    expect(ids(CHECKS)).toEqual(
      expect.arrayContaining([
        "node_version",
        "git_installed",
        "package_manager",
        "plumbwell_project",
        "env_files_ignored",
        "no_secret_under_public_name",
      ]),
    );
  });
});

describe("selectOnly", () => {
  const ordered = orderChecks([
    check("a"),
    check("b", okCheck("."), { needs: ["a"] }),
    check("c", okCheck("."), { needs: ["b"] }),
    check("d"),
  ]);

  it("keeps the check and everything it needs", () => {
    expect(ids(selectOnly(ordered, "c") ?? [])).toEqual(["a", "b", "c"]);
    expect(ids(selectOnly(ordered, "d") ?? [])).toEqual(["d"]);
  });

  it("gives nothing for an id that is not registered", () => {
    expect(selectOnly(ordered, "nope")).toBeUndefined();
  });
});

describe("runChecks", () => {
  it("does not run a check whose dependency does not hold, and says what it waits on", async () => {
    const first = check("first", todoAuto("First is not done.", "plumbwell fix"));
    const second = check("second", okCheck("."), { needs: ["first"] });
    const third = check("third", okCheck("."), { needs: ["second"] });
    const reports = await runChecks([first, second, third], { quick: false }, machine());
    expect(reports.map((r) => r.status)).toEqual(["todo_auto", "waiting", "waiting"]);
    expect(reports[1]).toMatchObject({ waits_on: "first" });
    expect(reports[1]?.say).toContain("Label of first");
    expect(reports[2]).toMatchObject({ waits_on: "second" });
    expect(second.runs + third.runs).toBe(0);
  });

  it("treats a dependency that is not known as not ok", async () => {
    const first = check("first", warn("It is not known."));
    const second = check("second", okCheck("."), { needs: ["first"] });
    const reports = await runChecks([first, second], { quick: false }, machine());
    expect(reports.map((r) => r.status)).toEqual(["warn", "waiting"]);
  });

  it("skips network checks in the quick form without running them", async () => {
    const local = check("local");
    const remote = check("remote", okCheck("."), { network: true });
    const after = check("after", okCheck("."), { needs: ["remote"] });
    const reports = await runChecks([local, remote, after], { quick: true }, machine());
    expect(reports.map((r) => r.status)).toEqual(["ok", "skipped", "waiting"]);
    expect(reports[1]?.say).toContain("quick");
    expect(remote.runs).toBe(0);
    const full = await runChecks([local, remote, after], { quick: false }, machine());
    expect(full.map((r) => r.status)).toEqual(["ok", "ok", "ok"]);
  });

  it("carries a check's id, group, label and next step into its report", async () => {
    const one = check("one", todoHuman("one", "Sign in.", "https://example.com"), {
      group: "accounts",
    });
    const [report] = await runChecks([one], { quick: false }, machine());
    expect(report).toEqual({
      id: "one",
      group: "accounts",
      label: "Label of one",
      status: "todo_human",
      say: "Sign in.",
      next: {
        then_run: "plumbwell doctor",
        verify: "plumbwell doctor --only one",
        url: "https://example.com",
      },
    });
  });
});
