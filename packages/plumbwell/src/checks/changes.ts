// The `changes` check: code does not change without an open OpenSpec change, and an open change says
// who can see and change its data. A small fix takes the short path: the agent says so with
// --small-fix, and this check holds it to what "small" means.
import type { Check, CheckInput, Failure } from "./check.js";

const CHANGES = "openspec/changes/";
const ARCHIVE = `${CHANGES}archive/`;
const RULE = "work-change-first";
export const ACCESS_HEADING = "Who can see and change the data";
/** A small fix is a few files. */
export const SMALL_FIX_FILES = 5;

/** The app's behaviour: its code and its database. Not guides, and not empty folders' markers. */
export function isBehaviour(path: string): boolean {
  return /^(src|supabase)\//.test(path) && !/\.md$|\/\.gitkeep$/.test(path);
}

/** The names of the open changes: a folder with a proposal that is not in the archive. */
export function openChanges(files: readonly string[]): string[] {
  return files.flatMap((path) => {
    const m = /^openspec\/changes\/([^/]+)\/proposal\.md$/.exec(path);
    return m?.[1] === undefined || m[1] === "archive" ? [] : [m[1]];
  });
}

/** What is wrong with the access section of a proposal, or nothing. */
export function accessSectionFault(proposal: string): string | undefined {
  const text = proposal.replace(/\r\n?/g, "\n").replace(/<!--[\s\S]*?-->/g, "");
  const at = text.split("\n").findIndex((line) => line.trim() === `## ${ACCESS_HEADING}`);
  if (at === -1) return `has no section "${ACCESS_HEADING}"`;
  const rest = text.split("\n").slice(at + 1);
  const next = rest.findIndex((line) => /^##? /.test(line));
  const body = (next === -1 ? rest : rest.slice(0, next)).join("\n").trim();
  if (body === "") return `has nothing under "${ACCESS_HEADING}"`;
  // The proposal's template marks what to fill in as <words in brackets>.
  if (/<[^<>\n]*\s[^<>\n]*>/.test(body)) {
    return `still has the template's words in brackets under "${ACCESS_HEADING}"`;
  }
  return undefined;
}

/** Why what changed is more than a small fix, or nothing. */
export function notSmall(
  changed: readonly string[],
  tracked: ReadonlySet<string>,
): string | undefined {
  const migration = changed.find((path) => path.startsWith("supabase/"));
  if (migration !== undefined) return `${migration} changes the database`;
  const screen = changed.find((path) => /\/page\.[jt]sx?$/.test(path) && !tracked.has(path));
  if (screen !== undefined) return `${screen} is a new screen`;
  if (changed.length > SMALL_FIX_FILES) return `it touches ${changed.length} files`;
  return undefined;
}

export async function findChangeFaults(input: CheckInput): Promise<Failure[]> {
  const failures: Failure[] = [];
  const open = openChanges(input.files);
  const changed = (input.only === undefined ? input.changed : [...input.only]).filter(isBehaviour);
  const first = changed[0];
  // A change archived in this same commit was open while its code was written.
  const archived = input.changed.some((path) => path.startsWith(ARCHIVE) && path.endsWith(".md"));
  if (first !== undefined && open.length === 0 && !archived) {
    const too = input.smallFix ? notSmall(changed, input.tracked) : undefined;
    if (!input.smallFix || too !== undefined) {
      failures.push({
        rule: RULE,
        where: { path: first },
        what:
          too === undefined
            ? "The app's code changed and no OpenSpec change is open."
            : `This is not a small fix, because ${too}, and no OpenSpec change is open.`,
        fix: `Stop editing code. Write the change under ${CHANGES} (what it does, the data it needs, who may see it, the screens) and ask the person for a plain yes, then build from its tasks.${
          too === undefined
            ? " If this only puts right what was already agreed, take the short path: run the check again with --small-fix, and commit it alone with one plain sentence that says what was fixed and why."
            : ""
        }`,
      });
    }
  }
  for (const name of open) {
    const path = `${CHANGES}${name}/proposal.md`;
    if (input.only !== undefined && !input.only.has(path)) continue;
    const fault = accessSectionFault((await input.read(path)) ?? "");
    if (fault === undefined) continue;
    failures.push({
      rule: RULE,
      where: { path },
      what: `The proposal of "${name}" ${fault}, so the person cannot know who will see their data.`,
      fix: `Under "## ${ACCESS_HEADING}", name each piece of data and say in plain words who can see it and who can add, change and delete it. If the change stores, shows and changes no data, say exactly that there in one sentence.`,
    });
  }
  return failures;
}

export const changes: Check = {
  name: "changes",
  rules: [RULE],
  fast: true,
  bypassable: true,
  run: async (input) => ({ failures: await findChangeFaults(input) }),
};
