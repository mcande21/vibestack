// `plumbwell guides check`, and the only module of the guides code that reads files. It walks the
// folder and does not ask Git, so it also works before the first commit.
import { readdir, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { completed, failureText } from "../checks/run.js";
import type { Command } from "../commands/registry.js";
import { findRoot } from "../doctor/edge.js";
import type { Io } from "../io.js";
import { failed, ok, type Result } from "../result.js";
import { type GuideFiles, guideProblems } from "./rules.js";

/** Folders no guide is about: what is installed, built, or Git's own. */
const LEFT_OUT = new Set(["node_modules", ".git", ".next", ".vercel", "coverage"]);

async function filesUnder(root: string, folder = ""): Promise<string[]> {
  const entries = await readdir(join(root, folder), { withFileTypes: true });
  const found = await Promise.all(
    entries
      .filter((entry) => !LEFT_OUT.has(entry.name))
      .map((entry) => {
        const path = folder === "" ? entry.name : `${folder}/${entry.name}`;
        return entry.isDirectory() ? filesUnder(root, path) : Promise.resolve([path]);
      }),
  );
  return found.flat();
}

export async function runGuidesCheck(
  args: readonly string[],
  io: Io,
  app: () => Promise<GuideFiles>,
): Promise<Result> {
  const first = args[0];
  if (first !== undefined) {
    return failed(
      "unknown_option",
      `"plumbwell guides check" does not know "${first}". It takes only --json.`,
    );
  }
  const problems = await guideProblems(await app());
  if (problems.length === 0) return ok({ say: "Every guide and decision record is in order." });
  for (const { path, problem, fix } of problems) {
    const failure = completed("guides", { where: { path }, what: problem, fix });
    io.stderr(`${failureText({ ...failure, rerun: "plumbwell guides check" })}\n`);
  }
  const others = problems.length - 1;
  return Object.assign(
    failed(
      "guides",
      `${problems[0]?.problem}${others === 0 ? "" : ` There ${others === 1 ? "is 1 more problem" : `are ${others} more problems`}; each is listed with --json.`}`,
    ),
    { problems },
  );
}

export const guidesCheck: Command = {
  name: "guides check",
  summary: "Check that every working directory has a guide that is short and true",
  flags: [],
  run: (args, io) =>
    runGuidesCheck(args, io, async () => {
      const started = resolve(io.cwd ?? ".");
      const root = (await findRoot(started)) ?? started;
      return {
        files: (await filesUnder(root)).sort(),
        read: async (path) => {
          try {
            return await readFile(join(root, path), "utf8");
          } catch {
            return undefined;
          }
        },
      };
    }),
};
