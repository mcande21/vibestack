import { describe, expect, it } from "vitest";
import { inOrder, parseRule, parseRules, SUMMARY_LIMIT } from "../../src/conventions/rule.js";
import { basePath, ruleText } from "./fixtures.js";

const problemsOf = (id: string, text: string, path = basePath(id)) => {
  const parsed = parseRule(path, text);
  return parsed.ok ? [] : parsed.problems.map((problem) => problem.problem);
};

describe("parseRule", () => {
  it("reads the fields and the body into a plain value", () => {
    const text = ruleText("data-names", {
      title: '"Names: in the database"',
      tier: "directory",
      scope: "supabase",
      check: "access-rules",
      fix: "Do the thing.",
      record: "0007",
    });
    const parsed = parseRule(basePath("data-names"), text);
    expect(parsed).toMatchObject({
      ok: true,
      rule: {
        path: basePath("data-names"),
        id: "data-names",
        area: "data",
        title: "Names: in the database",
        summary: "Summary of data-names.",
        tier: "directory",
        scope: "supabase",
        check: "access-rules",
        fix: "Do the thing.",
        record: "0007",
        addedBy: "base",
      },
    });
    if (parsed.ok) {
      expect(parsed.rule.body.startsWith("## Why")).toBe(true);
      expect(parsed.rule.body.endsWith("Look.")).toBe(true);
    }
  });

  it("reads a file with Windows line endings the same way", () => {
    const text = ruleText("data-names");
    expect(parseRule(basePath("data-names"), text.replaceAll("\n", "\r\n"))).toEqual(
      parseRule(basePath("data-names"), text),
    );
  });

  it("treats the check none as no check, and drops the scope of a rule outside the directory tier", () => {
    const parsed = parseRule(basePath("data-names"), ruleText("data-names", { scope: "supabase" }));
    expect(parsed).toMatchObject({ ok: true, rule: { check: undefined, scope: undefined } });
  });

  it("gives a malformed file back as problems that name the file and what to run", () => {
    expect(problemsOf("data-names", "# No fields\n")).toEqual([
      `${basePath("data-names")} does not start with a line of ---. Correct the file and run "plumbwell conventions build" again.`,
    ]);
    expect(problemsOf("data-names", "---\nid: data-names\n")[0]).toContain("no closing line");
    expect(
      problemsOf("data-names", ruleText("data-names").replace("tier: always", "tier always")),
    ).toEqual(expect.arrayContaining([expect.stringContaining('not "key: value"')]));
    expect(
      problemsOf(
        "data-names",
        ruleText("data-names").replace("tier: always", "tier: always\ntier: directory"),
      ),
    ).toEqual([expect.stringContaining("has the field tier twice")]);
  });

  it("names each field that is missing or cannot be used", () => {
    const cases: [Record<string, string | undefined>, string][] = [
      [{ title: undefined }, "has no title"],
      [{ summary: undefined }, "has no summary"],
      [{ added_by: undefined }, "has no added_by"],
      [{ tier: "sometimes" }, "has the tier sometimes"],
      [{ tier: "directory" }, "is in the directory tier and has no scope"],
      [{ tier: "directory", scope: "/supabase" }, "has the scope /supabase"],
      [{ tier: "directory", scope: "../elsewhere" }, "has the scope ../elsewhere"],
      [{ summary: `${"a".repeat(SUMMARY_LIMIT)}.` }, `the limit is ${SUMMARY_LIMIT}`],
    ];
    for (const [fields, expected] of cases) {
      expect(problemsOf("data-names", ruleText("data-names", fields))).toEqual([
        expect.stringContaining(expected),
      ]);
    }
  });

  it("holds the id to its shape, its area and the file's name", () => {
    expect(problemsOf("Data_Names", ruleText("Data_Names"))).toEqual([
      expect.stringContaining("lower case"),
    ]);
    expect(problemsOf("misc-thing", ruleText("misc-thing"))).toEqual([
      expect.stringContaining("does not start with an area"),
    ]);
    expect(problemsOf("data-names", ruleText("data-names"), "conventions/other.md")).toEqual([
      expect.stringContaining("the file must be named data-names.md"),
    ]);
  });

  it("refuses a rule with no body", () => {
    const text = ruleText("data-names").split("## Why")[0] ?? "";
    expect(problemsOf("data-names", text)).toEqual([expect.stringContaining("has no body")]);
  });
});

describe("parseRules", () => {
  const file = (path: string, id: string, fields = {}) => ({ path, text: ruleText(id, fields) });

  it("gives the rules by area, then by id, whatever order the files came in", () => {
    const files = ["env-b", "data-z", "work-b", "data-a", "work-a"].map((id) =>
      file(basePath(id), id),
    );
    const one = parseRules(files);
    const two = parseRules([...files].reverse());
    expect(one).toEqual(two);
    expect(one.ok && one.rules.map((rule) => rule.id)).toEqual([
      "work-a",
      "work-b",
      "data-a",
      "data-z",
      "env-b",
    ]);
    expect(one.ok && inOrder([...one.rules].reverse())).toEqual(one.ok && one.rules);
  });

  it("refuses two files with one id, and names both", () => {
    const parsed = parseRules([
      file(basePath("data-names"), "data-names"),
      file("conventions/data-names.md", "data-names", { added_by: "app" }),
    ]);
    expect(parsed).toMatchObject({ ok: false });
    expect(!parsed.ok && parsed.problems[0]?.problem).toContain(
      `conventions/data-names.md has the id data-names, which ${basePath("data-names")} also has`,
    );
  });

  it("gives every problem of every file, and no rules", () => {
    const parsed = parseRules([
      file(basePath("data-names"), "data-names", { tier: "sometimes" }),
      file(basePath("work-a"), "work-a", { title: undefined }),
      file(basePath("work-b"), "work-b"),
    ]);
    expect(!parsed.ok && parsed.problems.map((problem) => problem.path)).toEqual([
      basePath("data-names"),
      basePath("work-a"),
    ]);
  });
});
