import { describe, expect, it } from "vitest";
import { findCommand, run, splitFrameFlags } from "../src/cli.js";
import { MASK } from "../src/io.js";
import { failed, humanAction, ok } from "../src/result.js";
import { capture, command, keyShaped } from "./helpers.js";

const action = humanAction({
  step: "sign_in_to_vercel",
  say: "Sign in to Vercel in the window that opens.",
  url: "https://vercel.com/login",
  thenRun: "plumbwell setup",
  verify: "plumbwell doctor",
});

describe("plumbwell with no command", () => {
  it("prints help that lists the registry", async () => {
    const { io, out } = capture();
    expect(await run(["--help"], io, [command("doctor", ok())])).toBe(0);
    expect(out.join("\n")).toContain("Usage:");
    expect(out.join("\n")).toContain("doctor  Does doctor");
  });

  it("prints help when run bare, with the registry as it ships", async () => {
    const { io, out } = capture();
    expect(await run([], io)).toBe(0);
    expect(out.join("\n")).toContain("Commands:");
  });

  it("prints the version", async () => {
    const { io, out } = capture();
    expect(await run(["-v"], io)).toBe(0);
    expect(out[0]).toMatch(/^\d+\.\d+\.\d+/);
  });

  it("gives help and the version as one JSON document", async () => {
    const { io, out } = capture();
    expect(await run(["--help", "--json"], io, [command("doctor", ok())])).toBe(0);
    expect(JSON.parse(out[0] ?? "")).toMatchObject({
      status: "ok",
      commands: [{ name: "doctor", summary: "Does doctor" }],
    });
    const version = capture();
    expect(await run(["--json", "--version"], version.io)).toBe(0);
    expect(JSON.parse(version.out[0] ?? "").version).toMatch(/^\d+\.\d+\.\d+/);
  });

  it("exits 1 on an unknown command with one plain sentence", async () => {
    const { io, out, err } = capture();
    expect(await run(["nope"], io)).toBe(1);
    expect(out).toEqual([]);
    expect(err).toEqual([
      'plumbwell does not know the command "nope". Run "plumbwell --help" to see the commands it has.',
    ]);
  });

  it("exits 1 on an unknown command as JSON", async () => {
    const { io, out, err } = capture();
    expect(await run(["nope", "--json"], io)).toBe(1);
    expect(err).toEqual([]);
    expect(JSON.parse(out[0] ?? "")).toMatchObject({ status: "failed", code: "unknown_command" });
  });

  it("exits 1 on an unknown option", async () => {
    const { io, err } = capture();
    expect(await run(["--nope"], io)).toBe(1);
    expect(err.join("\n")).toContain("--help");
  });
});

describe("a command's result", () => {
  it("ok exits 0 with its JSON document", async () => {
    const { io, out } = capture();
    expect(await run(["doctor", "--json"], io, [command("doctor", ok({ checks_passed: 2 }))])).toBe(
      0,
    );
    expect(out).toHaveLength(1);
    expect(JSON.parse(out[0] ?? "")).toEqual({ status: "ok", checks_passed: 2 });
  });

  it("failed exits 1 with its JSON document", async () => {
    const { io, out } = capture();
    const result = failed("not_linked", "The app is not linked. Run plumbwell setup.");
    expect(await run(["doctor", "--json"], io, [command("doctor", result)])).toBe(1);
    expect(JSON.parse(out[0] ?? "")).toEqual(result);
  });

  it("human action exits 10 with the whole payload", async () => {
    const { io, out } = capture();
    expect(await run(["--json", "setup"], io, [command("setup", action)])).toBe(10);
    expect(JSON.parse(out[0] ?? "")).toEqual(action);
    expect(Object.keys(action)).toEqual(["status", "step", "say", "url", "then", "verify"]);
  });

  it("is printed as words without --json", async () => {
    const { io, out, err } = capture();
    expect(await run(["setup"], io, [command("setup", action)])).toBe(10);
    expect(out.join("\n")).toBe(
      [
        "Sign in to Vercel in the window that opens.",
        "Open: https://vercel.com/login",
        "Then run: plumbwell setup",
        "To check it worked: plumbwell doctor",
      ].join("\n"),
    );
    expect(err).toEqual([]);

    const fail = capture();
    expect(await run(["doctor"], fail.io, [command("doctor", failed("x", "It failed."))])).toBe(1);
    expect(fail.err).toEqual(["It failed."]);
    expect(fail.out).toEqual([]);
  });

  it("keeps standard output to one document and progress on standard error", async () => {
    const { io, out, err } = capture();
    await run(["doctor", "--json"], io, [command("doctor", ok(), "Checking the machine...")]);
    expect(out).toHaveLength(1);
    expect(JSON.parse(out[0] ?? "")).toEqual({ status: "ok" });
    expect(err).toEqual(["Checking the machine..."]);
  });
});

describe("a fault inside a command", () => {
  const fault = new Error("ENOENT: no such file");

  it("becomes a failed result with a plain sentence and no technical detail", async () => {
    const { io, out, err } = capture();
    expect(await run(["doctor", "--json"], io, [command("doctor", fault)])).toBe(1);
    const document = JSON.parse(out[0] ?? "");
    expect(document).toMatchObject({ status: "failed", code: "internal_error" });
    expect(document.say).not.toContain("ENOENT");
    expect(err).toEqual([]);
  });

  it("sends the detail to standard error when --debug asks for it", async () => {
    const { io, out, err } = capture();
    expect(await run(["doctor", "--json", "--debug"], io, [command("doctor", fault)])).toBe(1);
    expect(out).toHaveLength(1);
    expect(err.join("\n")).toContain("ENOENT");
  });

  it("covers a half-made payload: exit 1 and nothing half-made printed", async () => {
    const halfMade = { status: "human_action_required", step: "s", say: "Do it." } as never;
    const { io, out } = capture();
    expect(await run(["setup", "--json"], io, [command("setup", halfMade)])).toBe(1);
    expect(out).toHaveLength(1);
    expect(JSON.parse(out[0] ?? "").status).toBe("failed");
  });
});

describe("secrets", () => {
  it("are masked in a message, in the JSON document and in debug detail", async () => {
    const key = keyShaped();
    const env = { SUPABASE_SECRET_KEY: key };

    const text = capture(env);
    await run(["doctor"], text.io, [command("doctor", ok({ say: `Used ${key}.` }), `Got ${key}`)]);
    expect(text.out).toEqual([`Used ${MASK}.`]);
    expect(text.err).toEqual([`Got ${MASK}`]);

    const json = capture(env);
    await run(["doctor", "--json"], json.io, [command("doctor", ok({ found: key }))]);
    expect(JSON.parse(json.out[0] ?? "")).toEqual({ status: "ok", found: MASK });

    const debug = capture(env);
    await run(["doctor", "--debug"], debug.io, [command("doctor", new Error(`bad ${key}`))]);
    expect(debug.err.join("\n")).not.toContain(key);
  });
});

describe("splitFrameFlags", () => {
  it("takes the frame's flags and leaves the rest in order", () => {
    expect(splitFrameFlags(["secret", "--json", "set", "NAME", "--yes", "-h"])).toEqual({
      flags: { json: true, help: true, debug: false },
      rest: ["secret", "set", "NAME", "--yes"],
    });
  });

  it("leaves everything after -- to the command", () => {
    expect(splitFrameFlags(["run", "--", "--json"])).toEqual({
      flags: { json: false, help: false, debug: false },
      rest: ["run", "--", "--json"],
    });
  });
});

describe("findCommand", () => {
  const commands = [command("secret", ok()), command("secret set", ok())];

  it("picks the longest name that matches", () => {
    expect(findCommand(["secret", "set", "NAME"], commands)).toMatchObject({
      command: { name: "secret set" },
      args: ["NAME"],
    });
    expect(findCommand(["secret", "list"], commands)).toMatchObject({
      command: { name: "secret" },
      args: ["list"],
    });
  });

  it("finds nothing for a name that is not in the registry", () => {
    expect(findCommand(["ship"], commands)).toBeUndefined();
  });

  it("prints a command's summary for --help", async () => {
    const { io, out } = capture();
    expect(await run(["secret", "set", "--help"], io, commands)).toBe(0);
    expect(out).toEqual(["plumbwell secret set: Does secret set"]);
  });
});
