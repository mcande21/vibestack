// The boundary for unit tests: what a command is handed in place of the machine. It answers from
// recordings only. Code under test that asks a person, reaches the network or runs something
// nobody recorded gets an exception, so the test fails.
import { answerFrom, noAnswer } from "./recordings.mjs";

/**
 * @typedef {{ ran: true, code: number, stdout: string, stderr: string }} FakeOutcome
 * @typedef {{
 *   runProgram: (program: string, args: string[]) => Promise<FakeOutcome>,
 *   ask: (question: string) => Promise<string>,
 *   fetchJson: (url: string) => Promise<unknown>,
 *   isInteractive: boolean,
 * }} FakeParts
 */

/**
 * @param {readonly import("./recordings.mjs").Recording[]} recordings
 * @param {Partial<FakeParts>} [overrides]
 * @returns {FakeParts & { calls: string[][] }} `calls` holds every program asked for, in order
 */
export function fakeEdge(recordings, overrides = {}) {
  /** @type {string[][]} */
  const calls = [];
  return {
    calls,
    runProgram: async (program, args) => {
      calls.push([program, ...args]);
      for (const recording of recordings) {
        const call = answerFrom(recording, program, args);
        if (call !== undefined) {
          return { ran: true, code: call.exit_code, stdout: call.stdout, stderr: call.stderr };
        }
      }
      throw new Error(noAnswer(program, args));
    },
    ask: async (question) => {
      throw new Error(`The code under test asked a person: ${question}`);
    },
    fetchJson: async (url) => {
      throw new Error(`The code under test made a web request nobody supplied: ${url}`);
    },
    isInteractive: false,
    ...overrides,
  };
}
