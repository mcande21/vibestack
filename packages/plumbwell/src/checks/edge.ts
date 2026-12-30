// The thin edge of the checks: the only module here that reads files and asks Git. It fails closed:
// with no Git, or a file that is there and cannot be read, a check has no answer, and says so.
import { readFile } from "node:fs/promises";
import { join, relative, resolve, sep } from "node:path";
import { findRoot } from "../doctor/edge.js";
import type { Io } from "../io.js";
import { type ProgramOutcome, runProgram } from "../programs.js";
import { CannotKnow, type CheckInput } from "./check.js";
import type { CheckOptions } from "./run.js";

const GIT_TIME_LIMIT_MS = 15_000;

/** The names in a list Git ends with zero bytes. */
export function names(text: string): string[] {
  return text.split("\0").filter((name) => name !== "");
}

/** The changed files in `git status --porcelain -z`: a rename is followed by its old name. */
export function changedIn(status: string): string[] {
  const parts = names(status);
  const out: string[] = [];
  for (let i = 0; i < parts.length; i += 1) {
    const part = parts[i] ?? "";
    out.push(part.slice(3));
    if (/^[RC]|^.[RC]/.test(part)) i += 1;
  }
  return out;
}

export async function inputFor(io: Io, options: CheckOptions): Promise<CheckInput> {
  const started = resolve(io.cwd ?? ".");
  const base = (await findRoot(started)) ?? started;
  const run = (name: string, args: string[], timeoutMs: number): Promise<ProgramOutcome> =>
    runProgram(name, args, { cwd: base, env: io.env, timeoutMs });
  const git = async (...args: string[]): Promise<string> => {
    const outcome = await run("git", args, GIT_TIME_LIMIT_MS);
    if (!outcome.ran || outcome.code !== 0) {
      throw new CannotKnow(
        outcome.ran
          ? "this folder has no Git history. Go to the app's own folder, or run: git init"
          : "Git did not answer. Check that it is installed",
      );
    }
    return outcome.stdout;
  };

  const kept = names(await git("ls-files", "-z", "--cached"));
  const others = options.staged
    ? []
    : names(await git("ls-files", "-z", "--others", "--exclude-standard"));
  // From a folder inside the app every check would look at almost nothing, and hold.
  if (!kept.includes("package.json") && !others.includes("package.json")) {
    throw new CannotKnow("this is not the app's own folder. Go to the one that holds package.json");
  }
  // Paths from Git's top folder would be wrong when the app is a folder inside a larger one.
  const changed = options.staged
    ? names(await git("diff", "--cached", "--name-only", "--relative", "-z", "--diff-filter=ACMRT"))
    : await uncommitted(git);
  const edited = options.staged
    ? new Set(names(await git("diff", "--name-only", "--relative", "-z")))
    : new Set<string>();

  const texts = new Map<string, Promise<string | undefined>>();
  const read = async (path: string): Promise<string | undefined> => {
    // Changed again after it was staged: what is about to be committed is only in Git.
    if (edited.has(path)) return git("show", `:./${path}`);
    try {
      return await readFile(join(base, path), "utf8");
    } catch (err) {
      const code = (err as NodeJS.ErrnoException).code;
      if (code === "ENOENT" || code === "ENOTDIR" || code === "EISDIR") return undefined;
      throw new CannotKnow(`${path} cannot be read`);
    }
  };
  return {
    files: [...new Set([...kept, ...others])].sort(),
    tracked: new Set(kept),
    changed,
    only:
      options.files === undefined
        ? undefined
        : new Set(
            options.files.map((path) =>
              relative(base, resolve(started, path)).split(sep).join("/"),
            ),
          ),
    staged: options.staged,
    fast: options.fast,
    smallFix: options.smallFix,
    read: (path) => {
      const known = texts.get(path) ?? read(path);
      texts.set(path, known);
      return known;
    },
    runProgram: run,
  };
}

async function uncommitted(git: (...args: string[]) => Promise<string>): Promise<string[]> {
  const prefix = (await git("rev-parse", "--show-prefix")).trim();
  const status = await git("status", "--porcelain", "-z", "--untracked-files=all", "--", ".");
  return changedIn(status)
    .filter((path) => path.startsWith(prefix))
    .map((path) => path.slice(prefix.length));
}
