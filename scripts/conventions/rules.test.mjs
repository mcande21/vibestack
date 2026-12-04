import { describe, expect, it } from "vitest";
import {
  ALWAYS_LIMIT,
  bodyParts,
  checkAlwaysLimit,
  checkBody,
  checkCatalogue,
  checkFields,
  checkRule,
  checkUniqueIds,
  isDate,
  isServiceSource,
  parseRule,
  SUMMARY_LIMIT,
  tierCounts,
} from "./rules.mjs";

const DIR = "conventions/base";
const BODY = [
  "## Why",
  "A reason.",
  "## Incorrect",
  "```sql",
  "## Not a heading",
  "```",
  "## Correct",
  "Better.",
  "## Verify",
  "Look.",
].join("\n");

/** A well-formed rule file; `over` replaces fields, and a value of undefined drops one. */
function rule(over = {}, body = BODY) {
  const fields = {
    id: "data-rls-on-every-table",
    title: "Row Level Security on every table",
    summary: "Every table has Row Level Security on.",
    tier: "always",
    impact: "critical",
    source: "https://supabase.com/docs/guides/database/postgres/row-level-security",
    checked: "2026-12-04",
    check: "access-rules",
    fix: "Add the line that turns it on.",
    record: "0007",
    added_by: "base",
    ...over,
  };
  const lines = Object.entries(fields)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => `${k}: ${v}`);
  return `---\n${lines.join("\n")}\n---\n${body}\n`;
}
const fileOf = (over) => `${DIR}/${over?.id ?? "data-rls-on-every-table"}.md`;
const problemsOf = (over, body) => checkRule(fileOf(over), rule(over, body)).map((p) => p.problem);

describe("parseRule", () => {
  it("reads flat fields and the body", () => {
    const { fields, body, problems } = parseRule(rule());
    expect(problems).toEqual([]);
    expect(fields.get("id")).toBe("data-rls-on-every-table");
    expect(fields.get("source")).toBe(
      "https://supabase.com/docs/guides/database/postgres/row-level-security",
    );
    expect(body.startsWith("## Why")).toBe(true);
  });
  it("keeps colons inside a value and drops one pair of quotes", () => {
    const { fields } = parseRule('---\nfix: "Run: this"\ntitle: a: b\n---\nx');
    expect(fields.get("fix")).toBe("Run: this");
    expect(fields.get("title")).toBe("a: b");
  });
  it("reports a file with no front matter, or one never closed", () => {
    expect(parseRule("# A rule\n").problems).toEqual(["does not start with a line of ---"]);
    expect(parseRule("---\nid: a-b\n").problems).toEqual([
      "has no closing line of --- after its fields",
    ]);
  });
  it("reports a line that is not key: value, and a field given twice", () => {
    const { problems } = parseRule("---\nid: a-b\n  - nested\nid: a-c\n---\nx");
    expect(problems).toEqual([
      'has a line in its fields that is not "key: value": - nested',
      "has the field id twice",
    ]);
  });
});

describe("a well-formed rule file", () => {
  it("has no problem", () => {
    expect(problemsOf()).toEqual([]);
  });
  it("may leave out scope, checked, fix and record when nothing requires them", () => {
    expect(
      problemsOf({
        source: "Decision record 0002",
        checked: undefined,
        check: "none",
        fix: undefined,
        record: undefined,
      }),
    ).toEqual([]);
  });
});

describe("checkFields", () => {
  it("names a missing field", () => {
    expect(problemsOf({ summary: undefined })).toEqual(["has no summary"]);
    expect(problemsOf({ title: "" })).toEqual(["has no title"]);
  });
  it("refuses a field that is not agreed", () => {
    expect(problemsOf({ tags: "a" })).toEqual([
      "has a field tags, which is not one of the agreed fields",
    ]);
  });
  it("wants an id in lower case with hyphens, starting with an area", () => {
    expect(problemsOf({ id: "Data_RLS" })[0]).toMatch(/lower case, words joined by hyphens/);
    expect(problemsOf({ id: "table-rls" })).toEqual([
      expect.stringMatching(/does not start with an area/),
    ]);
  });
  it("wants the file named for the id", () => {
    expect(checkRule(`${DIR}/rls.md`, rule()).map((p) => p.problem)).toEqual([
      "has the id data-rls-on-every-table; the file must be named data-rls-on-every-table.md",
    ]);
  });
  it("wants a summary that is one short sentence", () => {
    expect(problemsOf({ summary: "No full stop" })).toEqual([
      "has a summary that is not a sentence ending in a full stop",
    ]);
    const long = `${"a".repeat(SUMMARY_LIMIT)}.`;
    expect(problemsOf({ summary: long })).toEqual([
      `has a summary of ${SUMMARY_LIMIT + 1} characters; the limit is ${SUMMARY_LIMIT}`,
    ]);
  });
  it("knows the tiers and the impacts", () => {
    expect(problemsOf({ tier: "sometimes" })[0]).toMatch(/has the tier sometimes/);
    expect(problemsOf({ impact: "low" })[0]).toMatch(/has the impact low/);
  });
  it("wants a scope on a directory rule, written as a directory", () => {
    expect(problemsOf({ tier: "directory" })).toEqual([
      "is in the directory tier and has no scope: the scope is missing",
    ]);
    expect(problemsOf({ tier: "directory", scope: "supabase" })).toEqual([]);
    expect(problemsOf({ tier: "directory", scope: "src/lib/supabase" })).toEqual([]);
    expect(problemsOf({ tier: "directory", scope: "/src/" })[0]).toMatch(/has the scope/);
  });
  it("wants a fix when there is a check", () => {
    expect(problemsOf({ fix: undefined })).toEqual([
      "names the check access-rules and has no fix: the fix is missing",
    ]);
    expect(problemsOf({ check: "none", fix: undefined })).toEqual([]);
    expect(problemsOf({ check: "advisor 0013" })[0]).toMatch(/has the check advisor 0013/);
  });
  it("wants a date when the source is a service's page", () => {
    expect(problemsOf({ checked: undefined })).toEqual([
      "names a Supabase, Vercel or Next.js page as its source and has no checked date: the date is missing",
    ]);
    expect(problemsOf({ checked: "4 Dec 2026" })[0]).toMatch(/write a real date as YYYY-MM-DD/);
    expect(problemsOf({ checked: "2026-02-30" })[0]).toMatch(/write a real date/);
  });
  it("wants a record of four digits and added_by to match the folder", () => {
    expect(problemsOf({ record: "7" })[0]).toMatch(/four digits/);
    expect(problemsOf({ added_by: "database-backups" })).toEqual([
      "has added_by database-backups; a rule in this folder says base",
    ]);
    expect(
      checkFields(`x/${"data-rls-on-every-table"}.md`, parseRule(rule({ added_by: "e" })).fields, {
        addedBy: "e",
      }),
    ).toEqual([]);
  });
});

describe("isDate and isServiceSource", () => {
  it("accepts only real dates", () => {
    expect(isDate("2026-12-04")).toBe(true);
    expect(isDate("2026-13-01")).toBe(false);
    expect(isDate("2026-1-1")).toBe(false);
  });
  it("knows a service's page from another source", () => {
    expect(isServiceSource("https://nextjs.org/docs/app/guides/data-security")).toBe(true);
    expect(isServiceSource("https://vercel.com/docs/environment-variables")).toBe(true);
    expect(isServiceSource("OWASP; https://supabase.com/docs/guides/api")).toBe(true);
    expect(isServiceSource("https://martinfowler.com/bliki/ParallelChange.html")).toBe(false);
    expect(isServiceSource("https://notsupabase.com/x")).toBe(false);
    expect(isServiceSource("Decision record 0002")).toBe(false);
  });
});

describe("checkBody", () => {
  it("reads headings outside code only", () => {
    expect(bodyParts(BODY)).toEqual(["Why", "Incorrect", "Correct", "Verify"]);
  });
  it("names a missing part, a wrong order, and an empty body", () => {
    expect(problemsOf({}, "## Why\nx\n## Incorrect\nx\n## Correct\nx")).toEqual([
      'has no "## Verify" part in its body',
    ]);
    expect(problemsOf({}, "## Why\n## Correct\n## Incorrect\n## Verify")[0]).toMatch(
      /in this order: Why, Incorrect, Correct, Verify/,
    );
    expect(checkBody("f", "")).toEqual([{ file: "f", problem: "has no body after its fields" }]);
  });
});

describe("the catalogue as a whole", () => {
  const entry = (id, over = {}) => ({
    file: `${DIR}/${id}.md`,
    fields: parseRule(rule({ id, ...over })).fields,
  });
  it("names both files that share an id", () => {
    const rules = [entry("data-a-b"), { ...entry("data-a-b"), file: `${DIR}/copy.md` }];
    expect(checkUniqueIds(rules)).toEqual([
      {
        file: `${DIR}/data-a-b.md`,
        problem: `has the id data-a-b, which ${DIR}/copy.md also has`,
      },
    ]);
  });
  it("allows 25 always-read rules and refuses 26", () => {
    const many = (n) => Array.from({ length: n }, (_, i) => entry(`work-rule-${i}`));
    expect(checkAlwaysLimit(DIR, many(ALWAYS_LIMIT))).toEqual([]);
    expect(checkAlwaysLimit(DIR, many(26))).toEqual([
      { file: DIR, problem: "the always tier holds 26 rules and the limit is 25" },
    ]);
    const directory = Array.from({ length: 30 }, (_, i) =>
      entry(`data-rule-${i}`, { tier: "directory", scope: "supabase" }),
    );
    expect(checkAlwaysLimit(DIR, directory)).toEqual([]);
  });
  it("counts the tiers", () => {
    expect(tierCounts([entry("work-a-b"), entry("ui-a-b", { tier: "directory" })])).toEqual({
      always: 1,
      directory: 1,
      "on-demand": 0,
    });
  });
  it("checks every file, and refuses one that is not a rule file", () => {
    const { problems, rules } = checkCatalogue(DIR, [
      { path: `${DIR}/work-a-b.md`, text: rule({ id: "work-a-b" }) },
      { path: `${DIR}/work-c-d.md`, text: rule({ id: "work-c-d", summary: undefined }) },
      { path: `${DIR}/notes.txt`, text: "" },
    ]);
    expect(rules).toHaveLength(2);
    expect(problems).toEqual([
      { file: `${DIR}/notes.txt`, problem: "is not a rule file: this folder holds only <id>.md" },
      { file: `${DIR}/work-c-d.md`, problem: "has no summary" },
    ]);
  });
});
