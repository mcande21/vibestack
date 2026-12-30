// Recorded answers of the outside tools, one file for each situation, under
// scripts/harness/recordings/<tool>/<situation>.json. The fake at the boundary and the stand-in
// programs both read them here, and neither ever invents an answer (decision record 0012).
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const RECORDINGS = join(dirname(fileURLToPath(import.meta.url)), "recordings");
export const ORIGINS = ["recorded", "hand-written"];

/**
 * @typedef {{ args: string[], exit_code: number, stdout: string, stderr: string }} Call
 * @typedef {{ tool: string, version: string, date: string, origin: string, calls: Call[] }} Recording
 */

/**
 * What is wrong with a recording, one line each. Pure.
 * @param {unknown} value
 * @returns {string[]}
 */
export function recordingProblems(value) {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return ["is not a JSON object"];
  }
  const recording = /** @type {Record<string, unknown>} */ (value);
  const problems = [];
  for (const key of ["tool", "version", "date", "origin"]) {
    if (typeof recording[key] !== "string" || recording[key] === "")
      problems.push(`has no "${key}"`);
  }
  if (typeof recording.date === "string" && !/^\d{4}-\d{2}-\d{2}$/.test(recording.date)) {
    problems.push('has a "date" that is not written like 2026-12-04');
  }
  if (typeof recording.origin === "string" && !ORIGINS.includes(recording.origin)) {
    problems.push(`has an "origin" that is not one of: ${ORIGINS.join(", ")}`);
  }
  if (!Array.isArray(recording.calls) || recording.calls.length === 0) {
    problems.push('has no "calls"');
    return problems;
  }
  const seen = new Set();
  recording.calls.forEach((call, index) => {
    const fine =
      Array.isArray(call?.args) &&
      call.args.every((/** @type {unknown} */ arg) => typeof arg === "string") &&
      Number.isInteger(call.exit_code) &&
      typeof call.stdout === "string" &&
      typeof call.stderr === "string";
    if (!fine)
      problems.push(`has a call (number ${index + 1}) without args, exit_code, stdout and stderr`);
    const line = JSON.stringify(call?.args);
    if (seen.has(line))
      problems.push(`answers the same arguments twice (call number ${index + 1})`);
    seen.add(line);
  });
  return problems;
}

/** The name of every recording: "supabase/signed-out". */
export function recordingNames() {
  return readdirSync(RECORDINGS, { recursive: true, encoding: "utf8" })
    .filter((path) => path.endsWith(".json"))
    .map((path) => path.replaceAll("\\", "/").slice(0, -".json".length))
    .sort();
}

/**
 * Reads one recording and throws, naming the file, when it does not have the right shape.
 * @param {string} name as in "supabase/signed-out"
 * @returns {Recording}
 */
export function loadRecording(name) {
  const value = JSON.parse(readFileSync(join(RECORDINGS, `${name}.json`), "utf8"));
  const problems = recordingProblems(value);
  if (value?.tool !== name.split("/")[0]) problems.push("is not in the folder of its tool");
  if (problems.length > 0) throw new Error(`The recording "${name}" ${problems.join("; it ")}.`);
  return value;
}

/**
 * The recorded answer to exactly these arguments, or undefined when there is none.
 * @param {Recording} recording
 * @param {string} program
 * @param {readonly string[]} args
 * @returns {Call | undefined}
 */
export function answerFrom(recording, program, args) {
  if (recording.tool !== program) return undefined;
  return recording.calls.find(
    (call) => call.args.length === args.length && call.args.every((arg, i) => arg === args[i]),
  );
}

/**
 * What a stand-in says when it is asked for something nobody recorded.
 * @param {string} program
 * @param {readonly string[]} args
 */
export function noAnswer(program, args) {
  return `no recorded answer for: ${[program, ...args].join(" ")}`;
}
