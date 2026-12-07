import type { CheckResult, ProgramOutcome } from "../../src/doctor/check.js";
import { okCheck } from "../../src/doctor/check.js";
import type { Edge } from "../../src/doctor/edge.js";
import type { Check } from "../../src/doctor/registry.js";

/** A check that returns what it is given and counts how often it was run. */
export function check(
  id: string,
  outcome: CheckResult = okCheck(`${id} holds.`),
  rest: Partial<Pick<Check, "needs" | "network" | "group">> = {},
): Check & { runs: number } {
  const made = {
    id,
    group: rest.group ?? ("machine" as const),
    label: `Label of ${id}`,
    needs: rest.needs ?? [],
    network: rest.network ?? false,
    runs: 0,
    run: async () => {
      made.runs += 1;
      return outcome;
    },
  };
  return made;
}

export function ran(stdout = "", code = 0): ProgramOutcome {
  return { ran: true, code, stdout };
}

export const NOT_STARTED: ProgramOutcome = { ran: false, code: -1, stdout: "" };

export interface Machine {
  root?: string | undefined;
  env?: Record<string, string>;
  /** Files by their path from the app's folder. */
  files?: Record<string, string>;
  /** Programs by their command line, as in "git --version". One not listed cannot be started. */
  programs?: Record<string, ProgramOutcome>;
  onPath?: string[];
}

/** A machine made of plain values, which keeps what was written to the cache. */
export function machine(facts: Machine = {}): Edge & { written: string[] } {
  const files = facts.files ?? {};
  const written: string[] = [];
  return {
    root: "root" in facts ? facts.root : "/app",
    env: facts.env ?? {},
    runProgram: async (name, args) => facts.programs?.[[name, ...args].join(" ")] ?? NOT_STARTED,
    isOnPath: async (name) => (facts.onPath ?? []).includes(name),
    readText: async (path) => files[path],
    listNames: async () => Object.keys(files).filter((path) => !path.includes("/")),
    now: () => "2026-12-07T00:00:00.000Z",
    writeLocalState: async (text) => {
      written.push(text);
    },
    written,
  };
}
