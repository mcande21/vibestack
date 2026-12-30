// An app in memory for the checks: a map of paths to texts, in place of the disk and of Git.
import type { CheckInput } from "../../src/checks/check.js";

export function appOf(
  files: Readonly<Record<string, string>>,
  given: Partial<CheckInput> = {},
): CheckInput {
  const paths = Object.keys(files).sort();
  return {
    files: paths,
    tracked: new Set(paths),
    changed: [],
    only: undefined,
    staged: false,
    fast: false,
    smallFix: false,
    read: async (path) => files[path],
    runProgram: async () => {
      throw new Error("No program was expected to be run.");
    },
    ...given,
  };
}
