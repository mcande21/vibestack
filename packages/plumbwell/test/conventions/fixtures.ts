import {
  APP_RULES_DIR,
  BASE_RULES_DIR,
  MARK_END,
  MARK_START,
  ROOT_GUIDE,
} from "../../src/conventions/plan.js";
import { parseRules, type Rule } from "../../src/conventions/rule.js";
import type { ConventionFiles } from "../../src/conventions/run.js";

/** The text of a rule file. A field set to nothing is left out. */
export function ruleText(id: string, fields: Record<string, string | undefined> = {}): string {
  const all: Record<string, string | undefined> = {
    id,
    title: `Title of ${id}`,
    summary: `Summary of ${id}.`,
    tier: "always",
    impact: "high",
    source: "A document",
    check: "none",
    added_by: "base",
    ...fields,
  };
  const lines = Object.entries(all).flatMap(([key, value]) =>
    value === undefined ? [] : [`${key}: ${value}`],
  );
  return [
    "---",
    ...lines,
    "---",
    "",
    "## Why",
    "",
    `Because of ${id}.`,
    "",
    "## Incorrect",
    "",
    "Wrong.",
    "",
    "## Correct",
    "",
    "Right.",
    "",
    "## Verify",
    "",
    "Look.",
    "",
  ].join("\n");
}

export function basePath(id: string): string {
  return `${BASE_RULES_DIR}/${id}.md`;
}

export function appPath(id: string): string {
  return `${APP_RULES_DIR}/${id}.md`;
}

/** Rule files read into rules. Throws when one is malformed: the fixture is wrong. */
export function rulesFrom(files: Record<string, string>): Rule[] {
  const parsed = parseRules(Object.entries(files).map(([path, text]) => ({ path, text })));
  if (!parsed.ok) throw new Error(parsed.problems.map((problem) => problem.problem).join("\n"));
  return parsed.rules;
}

/** A guide with text of the app's own on both sides of the marked section. */
export function guideText(name: string, between: string[] = ["old line"]): string {
  return [
    `# Guide for agents: ${name}`,
    "",
    "Mine, above.",
    "",
    MARK_START,
    ...between,
    MARK_END,
    "",
    "## This app's own notes",
    "",
    "Mine, below.",
    "",
  ].join("\n");
}

/** A small app: two always-read rules, two rules for `supabase`, one for `src/app`, one on demand. */
export function smallApp(): Record<string, string> {
  return {
    [basePath("work-change-first")]: ruleText("work-change-first"),
    [basePath("data-migrations-only")]: ruleText("data-migrations-only"),
    [basePath("data-names")]: ruleText("data-names", { tier: "directory", scope: "supabase" }),
    [basePath("data-types")]: ruleText("data-types", { tier: "directory", scope: "supabase" }),
    [basePath("ui-next-parts")]: ruleText("ui-next-parts", { tier: "directory", scope: "src/app" }),
    [appPath("err-our-own")]: ruleText("err-our-own", { tier: "on-demand", added_by: "app" }),
    [ROOT_GUIDE]: guideText("the app"),
    "supabase/AGENTS.md": guideText("supabase"),
    "src/app/AGENTS.md": guideText("src/app"),
  };
}

/** The app's files held in memory, with the paths written and removed. */
export function memoryFiles(start: Record<string, string>) {
  const held = new Map(Object.entries(start));
  const written: string[] = [];
  const removed: string[] = [];
  const files: ConventionFiles = {
    read: async (path) => held.get(path),
    list: async (folder) =>
      [...held.keys()]
        .filter(
          (path) => path.startsWith(`${folder}/`) && !path.slice(folder.length + 1).includes("/"),
        )
        .map((path) => path.slice(folder.length + 1)),
    write: async (path, text) => {
      held.set(path, text);
      written.push(path);
    },
    remove: async (path) => {
      held.delete(path);
      removed.push(path);
    },
  };
  return { files, held, written, removed };
}
