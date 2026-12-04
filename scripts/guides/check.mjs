// Checks the guides for agents: AGENTS.md (and CLAUDE.md beside it) in the root and every working directory.
// Usage: node scripts/guides/check.mjs   (prints one line per problem and exits 1 if there is any)
// The rules are in rules.mjs; this file only reads the repository.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  checkCommands,
  checkCompanion,
  checkGuideTable,
  checkHeadings,
  checkLength,
  checkParentSections,
  checkPaths,
  checkReading,
  checkSkills,
  compareGuides,
  GUIDE_LIMIT,
  PARENT_LIMIT,
  parseGuideTable,
  parseOutsideSkills,
  presentPaths,
  repoTree,
  WORKSPACE_ROOTS,
  workingDirectories,
} from "./rules.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
// What exists is what Git sees and is on disk: tracked files and untracked files that are not
// ignored, less any tracked file removed from the working copy and not yet committed. Build output
// (apps/native/www, dist, .vercel) and node_modules never change the result.
const gitFiles = execFileSync(
  "git",
  ["ls-files", "-z", "--cached", "--others", "--exclude-standard"],
  {
    cwd: root,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  },
).split("\0");
const tree = repoTree(presentPaths(gitFiles, (path) => existsSync(join(root, path))));
const read = (path) => (tree.exists(path) ? readFileSync(join(root, path), "utf8") : undefined);

const workspaces = WORKSPACE_ROOTS.flatMap((top) =>
  tree
    .subdirs(top)
    .filter((d) => tree.exists(`${top}/${d}/package.json`))
    .map((d) => `${top}/${d}`),
);
const required = workingDirectories(workspaces);
const scriptsOf = (dir) =>
  new Set(
    Object.keys(
      JSON.parse(read(dir === "." ? "package.json" : `${dir}/package.json`) ?? "{}").scripts ?? {},
    ),
  );
const scripts = {
  root: scriptsOf("."),
  packages: new Map(
    workspaces.map((w) => [JSON.parse(read(`${w}/package.json`) ?? "{}").name, scriptsOf(w)]),
  ),
};
const onDisk = tree.guideDirs();
const parentText = read("AGENTS.md") ?? "";
const listing = {
  topLevel: tree.topLevel,
  exists: tree.exists,
  dirEntries: tree.dirEntries,
  repoSkills: new Set(
    tree.subdirs(".agents/skills").filter((d) => tree.exists(`.agents/skills/${d}/SKILL.md`)),
  ),
  outsideSkills: new Set(parseOutsideSkills(parentText) ?? []),
  openChanges: new Set(tree.subdirs("openspec/changes").filter((d) => d !== "archive")),
};

const problems = [];
// The parent.
problems.push(...checkCompanion("AGENTS.md", read("CLAUDE.md")));
problems.push(...checkLength("AGENTS.md", parentText, PARENT_LIMIT));
problems.push(...checkParentSections("AGENTS.md", parentText));
problems.push(...checkPaths("AGENTS.md", ".", parentText, listing));
problems.push(...checkSkills("AGENTS.md", parentText, listing, { requireList: false }));
problems.push(...checkCommands("AGENTS.md", parentText, scripts));
problems.push(...checkGuideTable("AGENTS.md", parentText));
problems.push(
  ...compareGuides("AGENTS.md", { table: parseGuideTable(parentText) ?? [], onDisk, required }),
);
// Every directory guide that exists.
for (const dir of onDisk) {
  const guide = `${dir}/AGENTS.md`;
  const text = read(guide) ?? "";
  problems.push(...checkCompanion(guide, read(`${dir}/CLAUDE.md`)));
  problems.push(...checkHeadings(guide, dir, text));
  problems.push(...checkLength(guide, text, GUIDE_LIMIT));
  problems.push(...checkReading(guide, text));
  problems.push(...checkPaths(guide, dir, text, listing));
  problems.push(...checkSkills(guide, text, listing));
  problems.push(...checkCommands(guide, text, scripts));
}

for (const p of problems) console.error(`${p.guide}: ${p.problem}`);
if (problems.length > 0) {
  console.error(`Guides: ${problems.length} problem${problems.length === 1 ? "" : "s"}.`);
  process.exit(1);
}
console.log(`Guides are consistent: the parent and ${onDisk.length} directory guides.`);
