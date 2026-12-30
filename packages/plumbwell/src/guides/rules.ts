// The rules for the guides and decision records of a generated app. Pure: a list of files and a way
// to read them go in, problems come out. It enforces that every working directory has a guide, that
// a guide has its four sections and stays short, that it names only what exists, and that every
// decision record is in the list. Its reading of paths started from scripts/guides/rules.mjs in
// Plumbwell's own repository, which has seven sections and rules of its own.
import { posix } from "node:path";
import {
  DIRECTORY_GUIDE_LINES,
  GUIDE_NAME,
  INDEX_PATH,
  lineCount,
  ROOT_GUIDE,
  ROOT_GUIDE_LINES,
} from "../conventions/plan.js";

/** The working directories an app has from its first day. Each folder in FEATURES is one too. */
export const WORKING_DIRECTORIES = [
  "src",
  "src/app",
  "src/components",
  "src/lib",
  "src/lib/supabase",
  "src/server",
  "supabase",
  "docs",
  "openspec",
];
const FEATURES = "src/features/";
export const SECTIONS = ["What this directory is for", "Layout", "Conventions", "Testing here"];
export const RECORDS = "docs/decisions";
const RECORDS_LIST = `${RECORDS}/README.md`;
const SKILLS = ".agents/skills";

export interface GuideFiles {
  /** Every file of the app, from its root, with "/" between names. */
  files: readonly string[];
  read(path: string): Promise<string | undefined>;
}

export interface GuideProblem {
  path: string;
  /** One plain sentence: what is wrong. */
  problem: string;
  fix: string;
}

/** The directories that must have a guide: the fixed ones that are there, and every feature. */
export function workingDirectories(files: readonly string[]): string[] {
  const fixed = WORKING_DIRECTORIES.filter((dir) =>
    files.some((path) => path.startsWith(`${dir}/`)),
  );
  const features = files.flatMap((path) => {
    const rest = path.startsWith(FEATURES) ? path.slice(FEATURES.length).split("/") : [];
    return rest.length > 1 ? [`${FEATURES}${rest[0]}`] : [];
  });
  return [...fixed, ...[...new Set(features)].sort()];
}

interface Line {
  text: string;
  fenced: boolean;
}

function linesOf(text: string): Line[] {
  let fenced = false;
  return text.split(/\r?\n/).map((line) => {
    if (!/^\s*(```|~~~)/.test(line)) return { text: line, fenced };
    fenced = !fenced;
    return { text: line, fenced: true };
  });
}

export function headingsOf(text: string): string[] {
  return linesOf(text)
    .filter((line) => !line.fenced && line.text.startsWith("## "))
    .map((line) => line.text.slice(3).trim());
}

/** Every word written as code, outside fenced blocks, and every link to a file. */
function namedIn(text: string): { words: string[]; links: string[]; skills: string[] } {
  const words: string[] = [];
  const links: string[] = [];
  const skills: string[] = [];
  for (const line of linesOf(text)) {
    if (line.fenced) continue;
    for (const m of line.text.matchAll(/`([^`]+)`/g)) {
      words.push(...(m[1] ?? "").split(/\s+/).map((word) => word.replace(/[.,;:)]+$/, "")));
    }
    for (const m of line.text.matchAll(/\]\(([^)\s]+)\)/g)) {
      const target = (m[1] ?? "").split("#")[0] ?? "";
      if (target !== "" && !/^[a-z]+:/.test(target)) links.push(target);
    }
    for (const m of line.text.matchAll(/\bskills?\s+`([a-z0-9-]+)`|`([a-z0-9-]+)`\s+skill\b/g)) {
      skills.push(m[1] ?? m[2] ?? "");
    }
  }
  return { words, links, skills };
}

/** What is there: every file, and every folder a file is in. */
function everything(files: readonly string[]): Set<string> {
  const all = new Set(files);
  for (const file of files) {
    for (let dir = posix.dirname(file); dir !== "." && !all.has(dir); dir = posix.dirname(dir)) {
      all.add(dir);
    }
  }
  return all;
}

/** The part of a path before its first placeholder or wildcard. */
function fixedPart(path: string): string {
  const parts = path.split("/").filter((part) => part !== "");
  const cut = parts.findIndex((part) => /[*<{$]/.test(part));
  return (cut === -1 ? parts : parts.slice(0, cut)).join("/");
}

function deadNames(guide: string, text: string, all: ReadonlySet<string>): GuideProblem[] {
  const problems: GuideProblem[] = [];
  const dir = posix.dirname(guide);
  const { words, links, skills } = namedIn(text);
  const dead = new Set<string>();
  for (const word of words) {
    const isRelative = /^\.\.?\//.test(word);
    // A word is a path when it starts at something in the app's root and goes further, or is a file.
    const first = word.split("/")[0] ?? "";
    if (!isRelative && !(all.has(first) && (word.includes("/") || first.includes(".")))) continue;
    const path = fixedPart(isRelative ? posix.normalize(posix.join(dir, word)) : word);
    if (path !== "" && !all.has(path)) dead.add(word);
  }
  for (const link of links) {
    const path = posix.normalize(posix.join(dir, link)).replace(/\/$/, "");
    if (path !== "." && !all.has(path)) dead.add(link);
  }
  for (const word of dead) {
    problems.push({
      path: guide,
      problem: `${guide} names ${word}, which does not exist.`,
      fix: "Correct the path if the file was moved, or take the line out if it is gone.",
    });
  }
  for (const skill of new Set(skills)) {
    if (all.has(`${SKILLS}/${skill}/SKILL.md`)) continue;
    problems.push({
      path: guide,
      problem: `${guide} names the skill ${skill}, which is not in ${SKILLS}.`,
      fix: "Name a skill that is there, or take the line out.",
    });
  }
  return problems;
}

function tooLong(path: string, text: string, limit: number): GuideProblem[] {
  const lines = lineCount(text);
  if (lines < limit) return [];
  return [
    {
      path,
      problem: `${path} is ${lines} lines long, and it must stay under ${limit}.`,
      fix: "Shorten it: say each thing once, and move detail an agent needs only sometimes to a file of its own that the guide names.",
    },
  ];
}

function sectionFaults(path: string, text: string): GuideProblem[] {
  const found = headingsOf(text);
  const missing = SECTIONS.filter((name) => !found.includes(name));
  if (missing.length > 0) {
    return missing.map((name) => ({
      path,
      problem: `${path} has no section "## ${name}".`,
      fix: `Add it. A guide has these sections, in this order: ${SECTIONS.join(", ")}.`,
    }));
  }
  const order = found.filter((name) => SECTIONS.includes(name));
  if (order.join("|") === SECTIONS.join("|")) return [];
  return [
    {
      path,
      problem: `${path} has its sections out of order, or one of them twice.`,
      fix: `Put them in this order, each once: ${SECTIONS.join(", ")}.`,
    },
  ];
}

async function recordFaults({ files, read }: GuideFiles): Promise<GuideProblem[]> {
  const records = files.filter((path) => new RegExp(`^${RECORDS}/\\d{4}-[^/]+\\.md$`).test(path));
  const list = await read(RECORDS_LIST);
  if (list === undefined) {
    return [
      {
        path: RECORDS_LIST,
        problem: `There is no ${RECORDS_LIST}, the list of the app's decision records.`,
        fix: "Write it: what a record is, its format, and one line for each record that links to its file.",
      },
    ];
  }
  return [
    ...records
      .filter((path) => !list.includes(posix.basename(path)))
      .map((path) => ({
        path,
        problem: `The record ${path} is not in the list in ${RECORDS_LIST}.`,
        fix: `Add a line to ${RECORDS_LIST} that links to ${posix.basename(path)} and says in a few words what was decided.`,
      })),
    ...deadNames(RECORDS_LIST, list, everything(files)),
  ];
}

export async function guideProblems(app: GuideFiles): Promise<GuideProblem[]> {
  const problems: GuideProblem[] = [];
  const all = everything(app.files);

  // The root guide names folders that later work makes, so its paths are not checked.
  const root = await app.read(ROOT_GUIDE);
  if (root === undefined) {
    problems.push({
      path: ROOT_GUIDE,
      problem: `There is no ${ROOT_GUIDE} at the app's root.`,
      fix: "Go to the app's own folder. If this is that folder, bring the file back from Git.",
    });
  } else {
    problems.push(...tooLong(ROOT_GUIDE, root, ROOT_GUIDE_LINES));
    for (const needed of [INDEX_PATH, `${RECORDS}/`]) {
      if (root.includes(needed)) continue;
      problems.push({
        path: ROOT_GUIDE,
        problem: `${ROOT_GUIDE} does not send its reader to ${needed}.`,
        fix: `Name ${needed} where the guide says what to read before planning.`,
      });
    }
  }

  for (const dir of workingDirectories(app.files)) {
    const path = `${dir}/${GUIDE_NAME}`;
    const text = await app.read(path);
    if (text === undefined) {
      problems.push({
        path,
        problem: `The folder ${dir} has no guide.`,
        fix: `Write ${path} with these sections, in this order: ${SECTIONS.join(", ")}. Copy the shape of ${WORKING_DIRECTORIES[0]}/${GUIDE_NAME}.`,
      });
      continue;
    }
    problems.push(...sectionFaults(path, text));
    problems.push(...tooLong(path, text, DIRECTORY_GUIDE_LINES));
    problems.push(...deadNames(path, text, all));
  }
  problems.push(...(await recordFaults(app)));
  return problems;
}
