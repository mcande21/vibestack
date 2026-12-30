import { describe, expect, it } from "vitest";
import { loadRecording, recordingNames } from "./recordings.mjs";
import { findLeaks, findLeaksIn, scrub } from "./scrub.mjs";
import { keyShaped } from "./secrets.mjs";

// Every value is built from parts, so that none of these shapes is in the repository.
const REF = "abcde".repeat(4);
const LEAKS = {
  "sign-in in an address": [
    "postgres",
    "://",
    "postgres",
    ":",
    "hunter2",
    "@",
    "db.example.co",
  ].join(""),
  "email address": ["ada", "example.com"].join("@"),
  "home folder": ["", "home", "ada", "app"].join("/"),
  "signed token": [`eyJ${"a1".repeat(8)}`, `eyJ${"b2".repeat(8)}`, "c3".repeat(8)].join("."),
  key: keyShaped(),
  "Vercel identifier": ["prj", "a1B2".repeat(6)].join("_"),
  identifier: ["0a1b2c3d", "0a1b", "4a1b", "8a1b", "0a1b2c3d4e5f"].join("-"),
  "project identifier": REF,
  "long random text": "aB3d".repeat(10),
};

describe("the scrub and the gate", () => {
  for (const [kind, value] of Object.entries(LEAKS)) {
    it(`replaces and finds: ${kind}`, () => {
      const text = `before ${value} after`;
      expect(findLeaks(text)).toContain(kind);
      const clean = scrub(text);
      expect(clean).toMatch(/^before .*<[a-z-]+>.* after$/);
      expect(findLeaks(clean)).toEqual([]);
      expect(scrub(clean)).toBe(clean);
    });
  }

  it("finds the other home folders and other tools' keys", () => {
    for (const parts of [
      ["", "Users", "ada"],
      ["", "root", ".config"],
    ]) {
      expect(findLeaks(parts.join("/"))).toEqual(["home folder"]);
    }
    expect(findLeaks(["C:", "Users", "ada"].join("\\"))).toEqual(["home folder"]);
    for (const prefix of ["ghp", "sbp", "vcp"]) {
      expect(findLeaks([prefix, "a1b2".repeat(6)].join("_"))).toEqual(["key"]);
    }
  });

  it("finds an address hidden in base64", () => {
    const hidden = Buffer.from(`{"owner":"${LEAKS["email address"]}","n":12345}`).toString(
      "base64",
    );
    expect(findLeaks(hidden)).not.toEqual([]);
  });

  it("leaves ordinary output alone", () => {
    const text =
      "Access token not provided. Run supabase login or set SUPABASE_ACCESS_TOKEN.\n" +
      "See https://supabase.com/docs/guides/getting-started and human_action_required, v3.5.0";
    expect(scrub(text)).toBe(text);
    expect(findLeaks(text)).toEqual([]);
  });

  it("reads the text inside a document, where a line break would hide the value", () => {
    const recording = { calls: [{ stdout: `ok\n${REF}\n` }] };
    expect(findLeaks(JSON.stringify(recording))).toEqual([]);
    expect(findLeaksIn(recording)).toEqual(["project identifier"]);
  });
});

describe("the gate over every recording", () => {
  it.each(recordingNames())("%s has its header and holds nothing private", (name) => {
    expect(findLeaksIn(loadRecording(name))).toEqual([]);
  });
});
