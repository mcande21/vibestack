// Makes GitHub match docs/build/roadmap.json: one issue per item, with its labels, the phase's
// milestone and "blocked by" links for what it needs. Writes each new issue's number back into the
// roadmap. Run by hand (`pnpm roadmap:issues`), never by `pnpm check`: it needs the `gh` tool signed
// in and it changes GitHub. It never closes or deletes an issue.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkRoadmap, renderIssue, waves } from "./rules.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const path = join(root, "docs/build/roadmap.json");
const roadmap = JSON.parse(readFileSync(path, "utf8"));
const problems = checkRoadmap(roadmap);
if (problems.length > 0) {
  for (const problem of problems) console.error(problem);
  process.exit(1);
}

const repo = `repos/${roadmap.repository}`;
const gh = (args, input) => {
  const out = execFileSync("gh", ["api", ...args, ...(input ? ["--input", "-"] : [])], {
    encoding: "utf8",
    input: input ? JSON.stringify(input) : undefined,
    stdio: ["pipe", "pipe", "pipe"],
  });
  return out.trim() ? JSON.parse(out) : undefined;
};
const attempt = (args, input) => {
  try {
    return gh(args, input);
  } catch {
    return undefined;
  }
};
const save = () => writeFileSync(path, `${JSON.stringify(roadmap, null, 2)}\n`);

const wave = waves(roadmap.items);
const colours = {
  research: "5319e7",
  change: "0e8a16",
  gate: "b60205",
  track: "1d76db",
  wave: "c5def5",
};
const labelsOf = (item) => [item.kind, `track:${item.track}`, `wave:${wave.get(item.name)}`];
const have = new Set(gh([`${repo}/labels?per_page=100`]).map((label) => label.name));
for (const label of new Set(roadmap.items.flatMap(labelsOf))) {
  if (have.has(label)) continue;
  const colour = colours[label.split(":")[0]];
  gh(["-X", "POST", `${repo}/labels`], { name: label, color: colour });
}

const milestones = gh([`${repo}/milestones?state=all&per_page=100`]);
const milestone =
  milestones.find((m) => m.title === roadmap.phase) ??
  gh(["-X", "POST", `${repo}/milestones`], { title: roadmap.phase });

// First every issue exists, so that a body can name the issues it needs.
for (const item of roadmap.items) {
  if (item.issue) continue;
  const made = gh(["-X", "POST", `${repo}/issues`], {
    title: `${item.name}: ${item.title}`,
    body: item.summary,
  });
  item.issue = made.number;
  save();
  console.log(`#${made.number} ${item.name}`);
}

const ids = new Map();
for (const item of roadmap.items) {
  const issue = gh(["-X", "PATCH", `${repo}/issues/${item.issue}`], {
    title: `${item.name}: ${item.title}`,
    body: renderIssue(roadmap, item),
    labels: labelsOf(item),
    milestone: milestone.number,
  });
  ids.set(item.name, issue.id);
}

// "Blocked by" links. GitHub refuses a link that exists already; that is not a failure.
let linked = 0;
for (const item of roadmap.items) {
  for (const need of item.needs) {
    const made = attempt(["-X", "POST", `${repo}/issues/${item.issue}/dependencies/blocked_by`], {
      issue_id: ids.get(need),
    });
    if (made) linked += 1;
  }
}
console.log(`${roadmap.items.length} issues match the roadmap; ${linked} new "blocked by" links.`);
