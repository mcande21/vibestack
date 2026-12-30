import { describe, expect, it } from "vitest";
import { run } from "../src/cli.js";
import { parseDoctorArgs, runDoctor } from "../src/commands/doctor.js";
import { okCheck, todoAuto, todoHuman } from "../src/doctor/check.js";
import { ENV_FILE_PROBES } from "../src/doctor/checks/safety.js";
import { check, machine, ran } from "./doctor/stand-in.js";
import { capture, keyShaped } from "./helpers.js";

/** A machine where every check that ships holds. */
const healthy = {
  files: {
    ".plumbwell/project.json": '{"template_version":"0.1.0"}',
    "package-lock.json": "{}",
    ".env.local": "NEXT_PUBLIC_SUPABASE_URL=https://example.com\n",
  },
  programs: {
    "node --version": ran("v22.20.0\n"),
    "git --version": ran("git version 2.50.0\n"),
    [`git check-ignore ${ENV_FILE_PROBES.join(" ")}`]: ran(ENV_FILE_PROBES.join("\n")),
    "git ls-files -- .env* */.env*": ran(""),
  },
  onPath: ["npm"],
};

// The payload's key, held as a value so that no object here is written with a `then` key.
const THEN = "then";

describe("parseDoctorArgs", () => {
  it("reads --quick and --only in either spelling", () => {
    expect(parseDoctorArgs([])).toEqual({ quick: false, only: undefined });
    expect(parseDoctorArgs(["--quick", "--only", "a_b"])).toEqual({ quick: true, only: "a_b" });
    expect(parseDoctorArgs(["--only=a_b"])).toEqual({ quick: false, only: "a_b" });
  });

  it("fails on an option it does not know or an --only with no id", () => {
    expect(parseDoctorArgs(["--fast"])).toMatchObject({ status: "failed", code: "unknown_option" });
    expect(parseDoctorArgs(["--only"])).toMatchObject({ status: "failed", code: "missing_value" });
    expect(parseDoctorArgs(["--only", "--quick"])).toMatchObject({ code: "missing_value" });
  });
});

describe("runDoctor with the checks that ship", () => {
  it("lists every check as ok on a healthy machine", async () => {
    const result = await runDoctor([], machine(healthy));
    expect(result).toMatchObject({ status: "ok", next: null });
    const checks = (result as unknown as { checks: { status: string }[] }).checks;
    expect(checks).toHaveLength(6);
    expect(checks.every((one) => one.status === "ok")).toBe(true);
  });

  it("fails with one sentence outside a Plumbwell app", async () => {
    const result = await runDoctor([], machine({ ...healthy, root: undefined, files: {} }));
    expect(result).toEqual({
      status: "failed",
      code: "not_a_plumbwell_app",
      say: 'This folder is not a Plumbwell app. Run "npx create-plumbwell --assess" to see how to make one here.',
    });
  });

  it("reports a check as it is now, whatever the cache says", async () => {
    const cache = {
      last_doctor: {
        at: "2026-12-01T00:00:00.000Z",
        status: "ok",
        checks: [{ id: "node_version", status: "ok" }],
      },
    };
    const edge = machine({
      ...healthy,
      files: { ...healthy.files, ".plumbwell/local.json": JSON.stringify(cache) },
      programs: { ...healthy.programs, "node --version": ran("v18.0.0\n") },
    });
    const result = await runDoctor([], edge);
    expect(result).toMatchObject({ status: "human_action_required", step: "node_version" });
    // The cache is then written from what was found, not the other way round.
    expect(JSON.parse(edge.written[0] ?? "").last_doctor.checks[0]).toEqual({
      id: "node_version",
      status: "todo_human",
    });
  });

  it("runs as if a broken cache were empty", async () => {
    const edge = machine({
      ...healthy,
      files: { ...healthy.files, ".plumbwell/local.json": "{ broken" },
    });
    expect(await runDoctor([], edge)).toMatchObject({ status: "ok" });
    expect(JSON.parse(edge.written[0] ?? "")).toMatchObject({
      last_doctor: { at: "2026-12-07T00:00:00.000Z", status: "ok" },
    });
  });

  it("does not write the cache outside an app", async () => {
    const edge = machine({ ...healthy, root: undefined, files: {} });
    await runDoctor(["--only", "node_version"], edge);
    expect(edge.written).toEqual([]);
  });
});

describe("runDoctor with stand-in checks", () => {
  it("fails on an id that is not registered", async () => {
    const result = await runDoctor(["--only", "nope"], machine(), [check("a")]);
    expect(result).toEqual({
      status: "failed",
      code: "unknown_check",
      say: 'Doctor has no check named "nope". Run "plumbwell doctor --json" to see the id of every check.',
    });
  });

  it("runs one check and what it needs with --only", async () => {
    const a = check("a");
    const b = check("b", okCheck("."), { needs: ["a"] });
    const c = check("c");
    const result = await runDoctor(["--only", "b"], machine(), [a, b, c]);
    expect((result as unknown as { checks: { id: string }[] }).checks.map((one) => one.id)).toEqual(
      ["a", "b"],
    );
    expect(c.runs).toBe(0);
  });

  it("lists a network check as skipped with --quick, and never as ok", async () => {
    const remote = check("remote", okCheck("."), { network: true });
    const result = await runDoctor(["--quick"], machine(), [check("a"), remote]);
    expect(remote.runs).toBe(0);
    expect(result).toMatchObject({
      status: "ok",
      checks: [{ status: "ok" }, { id: "remote", status: "skipped" }],
    });
  });

  it("sends the checklist as progress when a person must act", async () => {
    const lines: string[] = [];
    const checks = [check("a", todoHuman("a", "Sign in."))];
    await runDoctor([], machine(), checks, (text) => lines.push(text));
    expect(lines.join("\n")).toContain("[needs you] Label of a. Sign in.");
    lines.length = 0;
    await runDoctor([], machine(), [check("a", todoAuto("A.", "fix a"))], (text) =>
      lines.push(text),
    );
    expect(lines).toEqual([]);
  });
});

describe("plumbwell doctor through the frame", () => {
  const doctorOver = (checks: Parameters<typeof runDoctor>[2], env = {}) => ({
    name: "doctor",
    summary: "",
    flags: [],
    run: async (args: string[]) => runDoctor(args, machine({ env }), checks),
  });

  it("prints one JSON document and exits 10 when a person must act", async () => {
    const { io, out } = capture();
    const command = doctorOver([check("a", todoHuman("a", "Sign in.", "https://example.com"))]);
    expect(await run(["doctor", "--json"], io, [command])).toBe(10);
    expect(out).toHaveLength(1);
    expect(JSON.parse(out[0] ?? "")).toMatchObject({
      status: "human_action_required",
      step: "a",
      [THEN]: "plumbwell doctor",
      checks: [{ id: "a", status: "todo_human" }],
    });
  });

  it("prints the checklist as text and exits 0 when nothing needs a person", async () => {
    const { io, out } = capture();
    expect(await run(["doctor"], io, [doctorOver([check("a")])])).toBe(0);
    expect(out[0]).toContain("[done] Label of a.");
  });

  it("exits 1 on an unknown check", async () => {
    const { io, err } = capture();
    expect(await run(["doctor", "--only", "nope"], io, [doctorOver([check("a")])])).toBe(1);
    expect(err[0]).toContain('no check named "nope"');
  });

  it("is in the registry as it ships", async () => {
    const { io, out } = capture();
    expect(await run(["--help"], io)).toBe(0);
    expect(out.join("\n")).toContain("doctor");
  });

  it("never prints the value of a secret a check repeats", async () => {
    const secret = keyShaped();
    const { io, out } = capture({ A_SECRET_KEY: secret });
    const leaky = check("a", todoAuto(`Found ${secret}.`, "fix"));
    await run(["doctor", "--json"], io, [doctorOver([leaky], { A_SECRET_KEY: secret })]);
    expect(out.join("\n")).not.toContain(secret);
  });
});
