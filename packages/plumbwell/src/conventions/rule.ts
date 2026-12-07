// Reads one rule file into a plain value. Pure: text in, a rule or its problems out.
// This module enforces the part of the rule-file format the build relies on (the whole format is
// written out in this repository's conventions guide): a malformed file is a list of problems,
// never an exception, and a rule that cannot be placed is never built.

/** The areas a rule's id may start with, in the order the built files list them. */
export const AREAS = [
  "work",
  "struct",
  "bff",
  "change",
  "data",
  "secret",
  "err",
  "dep",
  "docs",
  "auth",
  "key",
  "ui",
  "env",
] as const;
export type Area = (typeof AREAS)[number];

export const TIERS = ["always", "directory", "on-demand"] as const;
export type Tier = (typeof TIERS)[number];

/** A summary is one line of a guide, so it stays short. */
export const SUMMARY_LIMIT = 200;

export interface Rule {
  /** The file the rule was read from, from the app's root. */
  path: string;
  id: string;
  area: Area;
  title: string;
  summary: string;
  tier: Tier;
  /** The directory whose guide receives the rule. Always there for the directory tier. */
  scope: string | undefined;
  impact: string | undefined;
  source: string | undefined;
  checked: string | undefined;
  /** The `plumbwell check` subcommand that holds the rule, or nothing when none does. */
  check: string | undefined;
  fix: string | undefined;
  record: string | undefined;
  addedBy: string;
  body: string;
}

export interface Problem {
  path: string;
  /** One plain sentence: what is wrong and what to do. */
  problem: string;
}

export type ParsedRule = { ok: true; rule: Rule } | { ok: false; problems: Problem[] };

const ID = /^[a-z0-9]+(-[a-z0-9]+)+$/;
const SCOPE = /^[A-Za-z0-9._-]+(\/[A-Za-z0-9._-]+)*$/;

/** The same text with every line ending written as one line feed. */
export function withLineFeeds(text: string): string {
  return text.replace(/\r\n?/g, "\n");
}

function unquote(value: string): string {
  const m = value.match(/^(["'])(.*)\1$/);
  return m?.[2] ?? value;
}

function isArea(word: string): word is Area {
  return (AREAS as readonly string[]).includes(word);
}

function isTier(word: string): word is Tier {
  return (TIERS as readonly string[]).includes(word);
}

/**
 * Splits a rule file into its fields and body. The fields are flat `key: value` lines between two
 * `---` lines; a value may be wrapped in one pair of quotes, which are dropped.
 */
export function splitRule(text: string): {
  fields: Map<string, string>;
  body: string;
  faults: string[];
} {
  const lines = withLineFeeds(text).split("\n");
  const fields = new Map<string, string>();
  if (lines[0] !== "---")
    return { fields, body: "", faults: ["does not start with a line of ---"] };
  const end = lines.indexOf("---", 1);
  if (end === -1)
    return { fields, body: "", faults: ["has no closing line of --- after its fields"] };
  const faults: string[] = [];
  for (const line of lines.slice(1, end)) {
    if (line.trim() === "") continue;
    const m = line.match(/^([a-z_]+):(?: (.*))?$/);
    const key = m?.[1];
    if (key === undefined) {
      faults.push(`has a line in its fields that is not "key: value": ${line.trim()}`);
    } else if (fields.has(key)) {
      faults.push(`has the field ${key} twice`);
    } else {
      fields.set(key, unquote((m?.[2] ?? "").trim()));
    }
  }
  return {
    fields,
    body: lines
      .slice(end + 1)
      .join("\n")
      .trim(),
    faults,
  };
}

/** Reads one rule file. `path` is where it is, from the app's root; its name must be `<id>.md`. */
export function parseRule(path: string, text: string): ParsedRule {
  const { fields, body, faults } = splitRule(text);
  const get = (key: string): string | undefined => {
    const value = fields.get(key);
    return value === undefined || value === "" ? undefined : value;
  };
  for (const key of ["id", "title", "summary", "tier", "added_by"]) {
    if (fields.size > 0 && get(key) === undefined) faults.push(`has no ${key}`);
  }

  const id = get("id");
  const areaWord = id?.split("-")[0] ?? "";
  if (id !== undefined) {
    if (!ID.test(id)) faults.push(`has the id ${id}; an id is lower case, words joined by hyphens`);
    else if (!isArea(areaWord))
      faults.push(`has the id ${id}, which does not start with an area: ${AREAS.join(", ")}`);
    if (path.split("/").at(-1) !== `${id}.md`)
      faults.push(`has the id ${id}; the file must be named ${id}.md`);
  }
  const summary = get("summary");
  if (summary !== undefined && summary.length > SUMMARY_LIMIT)
    faults.push(`has a summary of ${summary.length} characters; the limit is ${SUMMARY_LIMIT}`);
  const tier = get("tier");
  if (tier !== undefined && !isTier(tier))
    faults.push(`has the tier ${tier}; a tier is one of: ${TIERS.join(", ")}`);
  const scope = get("scope");
  if (tier === "directory" && scope === undefined)
    faults.push("is in the directory tier and has no scope");
  // A scope becomes a path the build writes to, so it may never climb out of the app.
  if (
    scope !== undefined &&
    (!SCOPE.test(scope) || scope.split("/").some((part) => part === "." || part === ".."))
  )
    faults.push(
      `has the scope ${scope}; a scope is a directory from the app's root, with no / at either end`,
    );
  if (fields.size > 0 && body === "") faults.push("has no body after its fields");

  const title = get("title");
  const addedBy = get("added_by");
  if (
    faults.length > 0 ||
    id === undefined ||
    !isArea(areaWord) ||
    title === undefined ||
    summary === undefined ||
    tier === undefined ||
    !isTier(tier) ||
    addedBy === undefined
  ) {
    return {
      ok: false,
      problems: faults.map((fault) => ({
        path,
        problem: `${path} ${fault}. Correct the file and run "plumbwell conventions build" again.`,
      })),
    };
  }
  const check = get("check");
  return {
    ok: true,
    rule: {
      path,
      id,
      area: areaWord,
      title,
      summary,
      tier,
      scope: tier === "directory" ? scope : undefined,
      impact: get("impact"),
      source: get("source"),
      checked: get("checked"),
      check: check === "none" ? undefined : check,
      fix: get("fix"),
      record: get("record"),
      addedBy,
      body,
    },
  };
}

/** Rules in the one order every built file uses: by area, then by id. */
export function inOrder(rules: readonly Rule[]): Rule[] {
  return [...rules].sort(
    (a, b) =>
      AREAS.indexOf(a.area) - AREAS.indexOf(b.area) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
  );
}

/**
 * Reads every rule file. Two files may not carry one id. Returns the rules in order, or every
 * problem found; with a problem, nothing is built.
 */
export function parseRules(
  files: readonly { path: string; text: string }[],
): { ok: true; rules: Rule[] } | { ok: false; problems: Problem[] } {
  const problems: Problem[] = [];
  const rules: Rule[] = [];
  const seen = new Map<string, string>();
  for (const file of [...files].sort((a, b) => (a.path < b.path ? -1 : 1))) {
    const parsed = parseRule(file.path, file.text);
    if (!parsed.ok) {
      problems.push(...parsed.problems);
      continue;
    }
    const first = seen.get(parsed.rule.id);
    if (first !== undefined) {
      problems.push({
        path: file.path,
        problem: `${file.path} has the id ${parsed.rule.id}, which ${first} also has. Give one of them another id, or remove it, and run "plumbwell conventions build" again.`,
      });
      continue;
    }
    seen.set(parsed.rule.id, file.path);
    rules.push(parsed.rule);
  }
  return problems.length > 0 ? { ok: false, problems } : { ok: true, rules: inOrder(rules) };
}
