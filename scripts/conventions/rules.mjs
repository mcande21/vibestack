// The rules for the conventions catalogue (one rule per file under conventions/base), as pure
// functions. No file access here: check.mjs reads the files and hands each rule its name and text.
// The format is set by openspec change add-conventions-catalogue and written out for authors in
// conventions/AGENTS.md; a change to a rule here changes that guide in the same pull request.
//
// A file is { path, text }, where path is from the repository root.
// A problem is { file, problem }.

/** The areas a rule's id may start with. */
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
];
export const TIERS = ["always", "directory", "on-demand"];
export const IMPACTS = ["critical", "high", "medium"];
/** Every field a rule file may carry, in the order the guide gives them. */
export const FIELDS = [
  "id",
  "title",
  "summary",
  "tier",
  "scope",
  "impact",
  "source",
  "checked",
  "check",
  "fix",
  "record",
  "added_by",
];
/** The fields every rule file has. The others are required by a rule below, or optional. */
export const REQUIRED_FIELDS = [
  "id",
  "title",
  "summary",
  "tier",
  "impact",
  "source",
  "check",
  "added_by",
];
/** The body's four parts, as `## ` headings in this order. */
export const BODY_PARTS = ["Why", "Incorrect", "Correct", "Verify"];
export const ALWAYS_LIMIT = 25;
/** A summary is one line of a guide, so it stays short. */
export const SUMMARY_LIMIT = 200;
/** A source on one of these hosts is a service's page, and must say when it was checked. */
export const SERVICE_HOSTS = ["supabase.com", "vercel.com", "nextjs.org"];

/**
 * Splits a rule file into its front matter and body. The front matter is flat `key: value` lines
 * between two `---` lines: no lists, no nesting, no value over more than one line. A value may be
 * wrapped in one pair of quotes, which are dropped.
 * Returns { fields: Map, body, problems: string[] }.
 */
export function parseRule(text) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const fields = new Map();
  if (lines[0] !== "---")
    return { fields, body: "", problems: ["does not start with a line of ---"] };
  const end = lines.indexOf("---", 1);
  if (end === -1)
    return { fields, body: "", problems: ["has no closing line of --- after its fields"] };
  const problems = [];
  for (const line of lines.slice(1, end)) {
    if (line.trim() === "") continue;
    const m = line.match(/^([a-z_]+):(?: (.*))?$/);
    if (!m) {
      problems.push(`has a line in its fields that is not "key: value": ${line.trim()}`);
      continue;
    }
    const key = m[1];
    if (fields.has(key)) {
      problems.push(`has the field ${key} twice`);
      continue;
    }
    fields.set(key, unquote((m[2] ?? "").trim()));
  }
  return {
    fields,
    body: lines
      .slice(end + 1)
      .join("\n")
      .trim(),
    problems,
  };
}

function unquote(value) {
  const m = value.match(/^(["'])(.*)\1$/);
  return m ? m[2] : value;
}

/** True for a real calendar date written YYYY-MM-DD. */
export function isDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/** True when a source is a page of Supabase, Vercel or Next.js. */
export function isServiceSource(source) {
  return [...source.matchAll(/https?:\/\/([^/\s]+)/g)].some((m) =>
    SERVICE_HOSTS.some((host) => m[1] === host || m[1].endsWith(`.${host}`)),
  );
}

/** The `## ` headings of a body that sit outside fenced code, in order. */
export function bodyParts(body) {
  const out = [];
  let fenced = false;
  for (const line of body.split("\n")) {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    else if (!fenced && line.startsWith("## ")) out.push(line.slice(3).trim());
  }
  return out;
}

export function checkBody(file, body) {
  if (body === "") return [{ file, problem: "has no body after its fields" }];
  const found = bodyParts(body);
  if (found.join("|") === BODY_PARTS.join("|")) return [];
  const problems = BODY_PARTS.filter((part) => !found.includes(part)).map((part) => ({
    file,
    problem: `has no "## ${part}" part in its body`,
  }));
  if (problems.length === 0)
    problems.push({
      file,
      problem: `must have exactly these parts in its body, in this order: ${BODY_PARTS.join(", ")}`,
    });
  return problems;
}

/** The problems of one rule file's fields. `addedBy` is what its `added_by` must say. */
export function checkFields(file, fields, { addedBy = "base" } = {}) {
  const problems = [];
  const say = (problem) => problems.push({ file, problem });
  const has = (key) => (fields.get(key) ?? "") !== "";
  for (const key of fields.keys())
    if (!FIELDS.includes(key)) say(`has a field ${key}, which is not one of the agreed fields`);
  for (const key of REQUIRED_FIELDS) if (!has(key)) say(`has no ${key}`);

  if (has("id")) {
    const id = fields.get("id");
    const name = file.split("/").at(-1);
    if (!/^[a-z0-9]+(-[a-z0-9]+)+$/.test(id))
      say(`has the id ${id}; an id is lower case, words joined by hyphens`);
    else if (!AREAS.includes(id.split("-")[0]))
      say(`has the id ${id}, which does not start with an area: ${AREAS.join(", ")}`);
    if (name !== `${id}.md`) say(`has the id ${id}; the file must be named ${id}.md`);
  }
  if (has("summary")) {
    const summary = fields.get("summary");
    if (summary.length > SUMMARY_LIMIT)
      say(`has a summary of ${summary.length} characters; the limit is ${SUMMARY_LIMIT}`);
    if (!summary.endsWith(".")) say("has a summary that is not a sentence ending in a full stop");
  }
  if (has("tier") && !TIERS.includes(fields.get("tier")))
    say(`has the tier ${fields.get("tier")}; a tier is one of: ${TIERS.join(", ")}`);
  if (fields.get("tier") === "directory" && !has("scope"))
    say("is in the directory tier and has no scope: the scope is missing");
  if (has("scope") && !/^[A-Za-z0-9._-]+(\/[A-Za-z0-9._-]+)*$/.test(fields.get("scope")))
    say(
      `has the scope ${fields.get("scope")}; a scope is a directory from the app's root, with no / at either end`,
    );
  if (has("impact") && !IMPACTS.includes(fields.get("impact")))
    say(`has the impact ${fields.get("impact")}; an impact is one of: ${IMPACTS.join(", ")}`);
  if (has("checked") && !isDate(fields.get("checked")))
    say(`has the checked date ${fields.get("checked")}; write a real date as YYYY-MM-DD`);
  if (has("source") && isServiceSource(fields.get("source")) && !has("checked"))
    say(
      "names a Supabase, Vercel or Next.js page as its source and has no checked date: the date is missing",
    );
  if (has("check")) {
    const check = fields.get("check");
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(check))
      say(`has the check ${check}; a check is one subcommand name of plumbwell check, or none`);
    if (check !== "none" && !has("fix"))
      say(`names the check ${check} and has no fix: the fix is missing`);
  }
  if (has("record") && !/^\d{4}$/.test(fields.get("record")))
    say(`has the record ${fields.get("record")}; a record is the four digits of a decision record`);
  if (has("added_by") && fields.get("added_by") !== addedBy)
    say(`has added_by ${fields.get("added_by")}; a rule in this folder says ${addedBy}`);
  return problems;
}

/** The problems of one rule file: its front matter, its fields and its body. */
export function checkRule(file, text, options) {
  const { fields, body, problems } = parseRule(text);
  const out = problems.map((problem) => ({ file, problem }));
  if (fields.size === 0 && problems.length > 0) return out;
  return [...out, ...checkFields(file, fields, options), ...checkBody(file, body)];
}

/** Two files may not carry one id. One problem per id, naming every file that has it. */
export function checkUniqueIds(rules) {
  const byId = new Map();
  for (const { file, fields } of rules) {
    const id = fields.get("id");
    if (!id) continue;
    byId.set(id, [...(byId.get(id) ?? []), file]);
  }
  return [...byId]
    .filter(([, files]) => files.length > 1)
    .map(([id, files]) => ({
      file: files[0],
      problem: `has the id ${id}, which ${files.slice(1).join(" and ")} also has`,
    }));
}

/** The always tier holds at most ALWAYS_LIMIT rules. */
export function checkAlwaysLimit(dir, rules, limit = ALWAYS_LIMIT) {
  const n = rules.filter(({ fields }) => fields.get("tier") === "always").length;
  return n > limit
    ? [{ file: dir, problem: `the always tier holds ${n} rules and the limit is ${limit}` }]
    : [];
}

/** How many rules each tier holds, for the line the check prints when all is well. */
export function tierCounts(rules) {
  return Object.fromEntries(
    TIERS.map((tier) => [tier, rules.filter(({ fields }) => fields.get("tier") === tier).length]),
  );
}

/**
 * Every problem of a catalogue folder. `files` is [{ path, text }] for each entry of the folder;
 * an entry that is not a Markdown file is a problem, since the build copies the folder whole.
 */
export function checkCatalogue(dir, files, options) {
  const problems = [];
  const rules = [];
  for (const { path, text } of [...files].sort((a, b) => a.path.localeCompare(b.path))) {
    if (!path.endsWith(".md")) {
      problems.push({ file: path, problem: "is not a rule file: this folder holds only <id>.md" });
      continue;
    }
    problems.push(...checkRule(path, text, options));
    rules.push({ file: path, fields: parseRule(text).fields });
  }
  problems.push(...checkUniqueIds(rules), ...checkAlwaysLimit(dir, rules));
  return { problems, rules };
}
