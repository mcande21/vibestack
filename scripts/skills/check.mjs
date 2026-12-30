// Checks every skill Plumbwell ships: its form, what it names, its copies and its words.
// Usage: node scripts/skills/check.mjs   (prints one line per problem and exits 1 if there is any)
// The rules are in rules.mjs; this file only reads the repository. It runs nothing.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  copies,
  filesIn,
  foldersIn,
  IN_TEMPLATE,
  root,
  SKILL_FOLDERS,
  skillAt,
  TEMPLATE,
} from "./files.mjs";
import {
  checkAgentWords,
  checkCommands,
  checkCopy,
  checkFormat,
  checkKeys,
  checkPaths,
  checkRouting,
  checkSkillNames,
  commandTable,
  warningsOf,
} from "./rules.mjs";

const read = (path) => readFileSync(join(root, path), "utf8");
const parsed = (path) => JSON.parse(read(path));

const own = foldersIn("skills").map((name) => skillAt(`skills/${name}`));
const library = foldersIn("library").map((name) => skillAt(`library/${name}`));
const conventions = skillAt(`${SKILL_FOLDERS[0]}/${IN_TEMPLATE}`);
// Its rule files belong to the conventions check, and what is built from them is generated.
const inTemplate =
  conventions === undefined
    ? []
    : [{ ...conventions, files: new Map([["SKILL.md", conventions.files.get("SKILL.md") ?? ""]]) }];
const all = [...own, ...library, ...inTemplate];

const planned = new Map(Object.entries(parsed("scripts/skills/planned.json")));
const words = parsed("scripts/skills/agent-words.json");
const table = commandTable(filesIn("packages/plumbwell/src"));
const present = new Set([
  ...all.map((skill) => skill.name),
  ...Object.keys(parsed(`${TEMPLATE}/skills-lock.json`).skills),
  // Skills from outside that a tool other than the installer wrote. Ours count only at the source.
  ...foldersIn(SKILL_FOLDERS[0]).filter((name) => !name.startsWith("plumb-")),
]);
const guide = `${TEMPLATE}/AGENTS.md`;

const problems = [
  ...own.flatMap((skill) => checkFormat(skill, { prefix: "plumb-" })),
  ...[...library, ...inTemplate].flatMap((skill) => checkFormat(skill)),
];
let allowed = 0;
for (const skill of all) {
  const spoken = checkAgentWords(skill, words);
  allowed += spoken.allowed;
  problems.push(
    ...checkPaths(skill),
    ...checkCommands(skill, table),
    ...checkSkillNames(skill, new Set([...present, ...planned.keys()])),
    ...spoken.problems,
    ...checkKeys(skill),
  );
}
problems.push(
  ...checkRouting({
    file: guide,
    guide: read(guide),
    own: own.map((skill) => skill.name),
    known: present,
    planned,
    openChanges: new Set(foldersIn("openspec/changes")),
  }),
);
const made = copies();
for (const { source, folder } of made)
  problems.push(...checkCopy(source, folder, skillAt(folder), "pnpm skills:copy"));
for (const folder of SKILL_FOLDERS)
  for (const name of foldersIn(folder).filter((one) => one.startsWith("plumb-")))
    if (name !== IN_TEMPLATE && !own.some((skill) => skill.name === name))
      problems.push({ file: `${folder}/${name}`, problem: "has no source under skills" });

const text = ({ file, line, problem }) =>
  `${file}${line === undefined ? "" : `:${line}`}: ${problem}`;
for (const warning of warningsOf(all)) console.log(`Worth a look: ${text(warning)}`);
for (const problem of problems) console.error(text(problem));
if (problems.length > 0) {
  console.error(`Skills: ${problems.length} problem${problems.length === 1 ? "" : "s"}.`);
  process.exit(1);
}
console.log(
  `The skills are consistent: ${own.length + inTemplate.length} of Plumbwell's own, ${library.length} in library, ${made.length} copies, ${allowed} allowed ${allowed === 1 ? "mention" : "mentions"} of one agent.`,
);
