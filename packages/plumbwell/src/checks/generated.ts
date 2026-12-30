// The `generated` check: every file a command writes is what that command would write now. It runs
// the commands' own `--check`, so the check and the generator can never disagree. The files are read
// through the input, so with --staged it is what is about to be committed that is compared.
import { runConventionsBuild } from "../conventions/run.js";
import { DESIGN_FILE, runBuild, STYLESHEET } from "../design/run.js";
import type { Io } from "../io.js";
import type { Result } from "../result.js";
import type { Check, CheckInput, Failure } from "./check.js";

const SILENT: Io = { stdout: () => {}, stderr: () => {}, isTerminal: false, env: {} };
const never = () => {
  throw new Error("A check never writes.");
};
/** The files these commands read and write. */
const CONCERNED = [
  /^docs\/conventions\.md$/,
  /(^|\/)AGENTS\.md$/,
  /^conventions\//,
  /^\.agents\/skills\/plumb-conventions\//,
  /^DESIGN\.md$/,
  /^src\/app\/globals\.css$/,
];

function faultsOf(result: Result, path: string, command: string): Failure[] {
  if (result.status !== "failed") return [];
  const listed = (result as { problems?: { path: string; problem: string }[] }).problems;
  const all = listed ?? [{ path, problem: result.say }];
  return all.map((one) => ({
    where: { path: one.path },
    what: one.problem,
    fix: `If this file was edited by hand, move the edit to what it is made from (a rule file, or ${DESIGN_FILE}). Then run: ${command}`,
  }));
}

export async function findGeneratedFaults(input: CheckInput): Promise<Failure[]> {
  if (input.only !== undefined) {
    const touched = [...input.only].some((path) => CONCERNED.some((one) => one.test(path)));
    if (!touched) return [];
  }
  const list = async (folder: string) =>
    input.files
      .filter((path) => path.startsWith(`${folder}/`))
      .map((path) => path.slice(folder.length + 1))
      .filter((name) => !name.includes("/"));
  const conventions = await runConventionsBuild(["--check"], SILENT, {
    read: input.read,
    list,
    write: never,
    remove: never,
  });
  const theme = await runBuild(["--check"], SILENT, { read: input.read, write: never });
  return [
    ...faultsOf(conventions, "docs/conventions.md", "plumbwell conventions build"),
    ...faultsOf(theme, STYLESHEET, "plumbwell design build"),
  ];
}

export const generated: Check = {
  name: "generated",
  rules: [],
  fast: true,
  bypassable: true,
  run: async (input) => ({ failures: await findGeneratedFaults(input) }),
};
