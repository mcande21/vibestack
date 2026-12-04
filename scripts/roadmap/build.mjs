// Writes docs/build/build-plan.md from docs/build/roadmap.json, or checks that it is current.
// Usage: node scripts/roadmap/build.mjs           writes the plan
//        node scripts/roadmap/build.mjs --check   prints one line per problem and exits 1 if there is any
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkFolders, checkRoadmap, renderPlan } from "./rules.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const planPath = join(root, "docs/build/build-plan.md");
const roadmap = JSON.parse(readFileSync(join(root, "docs/build/roadmap.json"), "utf8"));
const folders = (path) =>
  existsSync(path)
    ? readdirSync(path, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
    : [];
const open = new Set(folders(join(root, "openspec/changes")).filter((name) => name !== "archive"));
// An archived folder is named with its date first: 2026-12-04-add-doctor.
const archived = new Set(
  folders(join(root, "openspec/changes/archive")).map((name) =>
    name.replace(/^\d{4}-\d{2}-\d{2}-/, ""),
  ),
);

const problems = checkRoadmap(roadmap);
if (problems.length === 0) problems.push(...checkFolders(roadmap, open, archived));
if (problems.length === 0) {
  const plan = renderPlan(roadmap, archived);
  if (process.argv.includes("--check")) {
    const current = existsSync(planPath) ? readFileSync(planPath, "utf8") : "";
    if (current !== plan) {
      problems.push(
        "docs/build/build-plan.md is out of date: run `pnpm roadmap:build` and commit the result",
      );
    }
  } else {
    writeFileSync(planPath, plan);
    console.log("Wrote docs/build/build-plan.md");
  }
}
for (const problem of problems) console.error(problem);
process.exit(problems.length > 0 ? 1 : 0);
