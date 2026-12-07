// What `plumbwell conventions build` does, given the app's files and the Io. The files are
// handed in, so a test can stand in for them; `commands.ts` hands in the real ones.
import { parseArgs } from "node:util";
import type { Io } from "../io.js";
import { failed, ok, type Result } from "../result.js";
import {
  APP_RULES_DIR,
  BASE_RULES_DIR,
  BUILD_COMMAND,
  FAILURE_CODES,
  type FailureCode,
  GUIDE_NAME,
  type PlanProblem,
  pathsToRead,
  planBuild,
  REFERENCES_DIR,
  staleProblems,
} from "./plan.js";
import { parseRules } from "./rule.js";

/** The app's files, by their path from the app's root. */
export interface ConventionFiles {
  /** The file's text, or nothing when it is not there. */
  read(path: string): Promise<string | undefined>;
  /** The names of the files directly in a folder; none when the folder is not there. */
  list(folder: string): Promise<string[]>;
  write(path: string, text: string): Promise<void>;
  remove(path: string): Promise<void>;
}

/** A guide may sit in the app's own rules folder; it is not a rule file. */
const NOT_RULES = new Set([GUIDE_NAME, "CLAUDE.md"]);

/** A long list of stale files says one thing many times, so only the first few are printed. */
const MOST_LISTED = 10;

function failure(problems: readonly PlanProblem[], io: Io): Result {
  const code: FailureCode =
    FAILURE_CODES.find((name) => problems.some((problem) => problem.code === name)) ?? "stale";
  const first = problems.find((problem) => problem.code === code) ?? problems[0];
  const others = problems.length - 1;
  // The problems for a person reading along; the result's sentence stays one thing to do.
  if (others > 0) {
    for (const problem of problems.slice(0, MOST_LISTED)) io.stderr(problem.problem);
    if (problems.length > MOST_LISTED) io.stderr(`And ${problems.length - MOST_LISTED} more.`);
  }
  const more =
    others > 0
      ? ` There ${others === 1 ? "is 1 more problem" : `are ${others} more problems`}; each is listed with --json.`
      : "";
  return Object.assign(
    failed(code, `${first?.problem ?? "The conventions could not be built."}${more}`),
    { problems: problems.map(({ path, problem }) => ({ path, problem })) },
  );
}

async function readRuleFiles(files: ConventionFiles): Promise<{ path: string; text: string }[]> {
  const found: { path: string; text: string }[] = [];
  for (const folder of [BASE_RULES_DIR, APP_RULES_DIR]) {
    for (const name of (await files.list(folder)).sort()) {
      if (!name.endsWith(".md") || NOT_RULES.has(name)) continue;
      const path = `${folder}/${name}`;
      const text = await files.read(path);
      if (text !== undefined) found.push({ path, text });
    }
  }
  return found;
}

/** `plumbwell conventions build`: writes the app's rule set, or with `--check` only compares. */
export async function runConventionsBuild(
  args: string[],
  io: Io,
  files: ConventionFiles,
): Promise<Result> {
  let check: boolean;
  try {
    const parsed = parseArgs({
      args,
      options: { check: { type: "boolean" } },
      allowPositionals: false,
    });
    check = parsed.values.check === true;
  } catch (err) {
    const detail =
      err instanceof Error ? err.message.split(". ")[0] : "It was given an option it does not take";
    return failed("unknown_option", `${detail}. "${BUILD_COMMAND}" takes --check and --json.`);
  }

  const ruleFiles = await readRuleFiles(files);
  if (ruleFiles.length === 0) {
    return failure(
      [
        {
          code: "no_rules",
          path: BASE_RULES_DIR,
          problem: `There are no rule files in ${BASE_RULES_DIR} or ${APP_RULES_DIR}. Go to the app's own folder and run "${BUILD_COMMAND}" again.`,
        },
      ],
      io,
    );
  }
  const parsed = parseRules(ruleFiles);
  if (!parsed.ok) {
    return failure(
      parsed.problems.map((problem) => ({ ...problem, code: "bad_rule" as const })),
      io,
    );
  }

  const current = new Map<string, string>();
  for (const path of pathsToRead(parsed.rules)) {
    const text = await files.read(path);
    if (text !== undefined) current.set(path, text);
  }
  const plan = planBuild(parsed.rules, current, await files.list(REFERENCES_DIR));
  const problems = check ? [...plan.problems, ...staleProblems(plan)] : plan.problems;
  // With any problem nothing is written, so a build is whole or not at all.
  if (problems.length > 0) return failure(problems, io);

  const total = parsed.rules.length;
  const details = { rules: plan.counts };
  if (check) {
    return ok({
      say: `The conventions are up to date with the ${total} rule files and within their limits.`,
      written: [],
      removed: [],
      ...details,
    });
  }
  const written = plan.files.filter((file) => file.changed);
  for (const file of written) await files.write(file.path, file.text);
  for (const path of plan.remove) await files.remove(path);
  const changed = written.length + plan.remove.length;
  return ok({
    say:
      changed === 0
        ? `The conventions already match the ${total} rule files. Nothing was changed.`
        : `The conventions are built from the ${total} rule files: ${written.length} written, ${plan.remove.length} removed.`,
    written: written.map((file) => file.path),
    removed: plan.remove,
    ...details,
  });
}
