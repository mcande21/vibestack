// What is left to do in the target folder. Pure: the edge reads the facts, this decides.
// Each step is done only when it is not done already, so a second run finishes an interrupted
// first run and never copies twice (docs/conventions.md, section 4).

/** The file written last by the copy. Its presence means the copy finished. */
export const MARKER = ".plumbwell/project.json";

export interface FolderFacts {
  /** The names in the target folder. Empty when it does not exist. */
  entries: string[];
  /** The marker file is there. */
  copied: boolean;
  /** npm finished an install there. */
  installed: boolean;
  /** The marker file is in a commit. */
  committed: boolean;
}

export type Plan =
  | { kind: "folder_in_use" }
  | { kind: "steps"; copy: boolean; install: boolean; startRepository: boolean; commit: boolean };

export function planScaffold(facts: FolderFacts, wanted: { install: boolean }): Plan {
  const others = facts.entries.filter((name) => name !== ".git");
  if (!facts.copied && others.length > 0) return { kind: "folder_in_use" };
  return {
    kind: "steps",
    copy: !facts.copied,
    install: wanted.install && !facts.installed,
    startRepository: !facts.entries.includes(".git"),
    commit: !facts.committed,
  };
}
