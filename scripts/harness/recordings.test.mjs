import { describe, expect, it } from "vitest";
import { fakeEdge } from "./fake-edge.mjs";
import { answerFrom, loadRecording, recordingProblems } from "./recordings.mjs";

const call = { args: ["whoami", "--json"], exit_code: 1, stdout: "", stderr: "no\n" };
const recording = {
  tool: "vercel",
  version: "1.0.0",
  date: "2026-12-04",
  origin: "hand-written",
  calls: [call],
};

describe("a recording", () => {
  it("passes with its header and calls", () => {
    expect(recordingProblems(recording)).toEqual([]);
  });

  it("fails without its header, naming what is missing", () => {
    expect(recordingProblems({ calls: [call] })).toEqual([
      'has no "tool"',
      'has no "version"',
      'has no "date"',
      'has no "origin"',
    ]);
  });

  it("fails on an unknown origin, a loose date, a bad call and a repeated one", () => {
    const problems = recordingProblems({
      ...recording,
      origin: "guessed",
      date: "yesterday",
      calls: [call, call, { args: ["x"] }],
    });
    expect(problems).toHaveLength(4);
    expect(recordingProblems({ ...recording, calls: [] })).toEqual(['has no "calls"']);
    expect(recordingProblems(null)).toEqual(["is not a JSON object"]);
  });

  it("answers only the exact arguments, for its own tool", () => {
    expect(answerFrom(recording, "vercel", ["whoami", "--json"])).toBe(call);
    expect(answerFrom(recording, "vercel", ["whoami"])).toBeUndefined();
    expect(answerFrom(recording, "vercel", ["whoami", "--json", "x"])).toBeUndefined();
    expect(answerFrom(recording, "vercel", ["--json", "whoami"])).toBeUndefined();
    expect(answerFrom(recording, "gh", ["whoami", "--json"])).toBeUndefined();
  });
});

describe("the fake at the boundary", () => {
  it("answers from the recordings and keeps what it was asked", async () => {
    const edge = fakeEdge([loadRecording("supabase/signed-out"), loadRecording("gh/signed-out")]);
    const outcome = await edge.runProgram("gh", ["auth", "status"]);
    expect(outcome).toMatchObject({ ran: true, code: 1, stdout: "" });
    expect(outcome.stderr).toContain("not logged in");
    expect(edge.calls).toEqual([["gh", "auth", "status"]]);
    expect(edge.isInteractive).toBe(false);
  });

  it("throws on anything not recorded, on a question and on a web request", async () => {
    const edge = fakeEdge([recording]);
    await expect(edge.runProgram("vercel", ["link"])).rejects.toThrow(
      "no recorded answer for: vercel link",
    );
    await expect(edge.ask("Your name?")).rejects.toThrow("Your name?");
    await expect(edge.fetchJson("https://example.com")).rejects.toThrow("https://example.com");
  });

  it("uses what the test supplies", async () => {
    const edge = fakeEdge([], { ask: async () => "Ada", isInteractive: true });
    expect(await edge.ask("Your name?")).toBe("Ada");
    expect(edge.isInteractive).toBe(true);
  });
});
