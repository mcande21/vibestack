import { describe, expect, it } from "vitest";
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
  cleanWord,
  codeWords,
  compareGuides,
  fixedPrefix,
  GUIDE_LIMIT,
  guideTitle,
  HEADINGS,
  linkTargets,
  parseGuideTable,
  parseOutsideSkills,
  pathExists,
  pnpmCalls,
  presentPaths,
  repoTree,
  workingDirectories,
} from "./rules.mjs";

const G = "packages/x/AGENTS.md";
const DIR = "packages/x";
const files = new Set([
  "docs",
  "docs/build",
  "docs/build/decisions.md",
  "packages",
  "packages/x",
  "packages/x/src",
  "packages/x/src/index.ts",
  "supabase",
  "supabase/dev",
  "supabase/dev/rls-check.sql",
  "openspec",
  "openspec/changes",
  "package.json",
  "apps",
  "apps/web",
  "apps/web/api",
  "apps/web/api/e",
  "apps/web/api/e/[id].ts",
  "packages/x/src/types",
  "packages/x/src/types/aurora",
  "packages/x/src/types/aurora/gates.ts",
  "packages/x/src/types/milky-way",
  "packages/x/src/types/milky-way/gates.ts",
]);
const listing = {
  topLevel: new Set(["apps", "docs", "packages", "supabase", "openspec", "package.json"]),
  exists: (p) => p === "." || files.has(p),
  dirEntries: (dir) => {
    if (dir === DIR) return new Set(["src", "package.json"]);
    const prefix = dir === "." ? "" : `${dir}/`;
    return new Set(
      [...files]
        .filter((f) => f.startsWith(prefix) && !f.slice(prefix.length).includes("/"))
        .map((f) => f.slice(prefix.length)),
    );
  },
  repoSkills: new Set(["plumbwell-frontend", "openspec-propose"]),
  outsideSkills: new Set(["supabase:supabase", "context7", "writing-plans"]),
  openChanges: new Set(["separate-api-app"]),
};
const problems = (list) => list.map((p) => p.problem);

function guide({ skills = ["- `plumbwell-frontend`: Load it first."], body = "" } = {}) {
  const parts = [guideTitle(DIR), ""];
  for (const h of HEADINGS) {
    parts.push(`## ${h}`, "");
    if (h === "Before you work here") parts.push("### Skills", "", ...skills, "");
    if (h === "Conventions") parts.push(body, "");
  }
  return parts.join("\n");
}

describe("workingDirectories", () => {
  it("lists the workspaces found on disk, then the fixed folders", () => {
    expect(workingDirectories(["packages/x", "apps/web"])).toEqual([
      "apps/web",
      "packages/x",
      "skills",
      "library",
      "conventions",
      "plugins",
      "templates",
      "docs",
      "openspec",
      "scripts",
    ]);
  });
});

describe("checkCompanion", () => {
  it("passes the one-line import", () => {
    expect(checkCompanion(G, "@AGENTS.md\n")).toEqual([]);
  });
  it("fails when missing or holding anything else", () => {
    expect(problems(checkCompanion(G, undefined))).toEqual(["has no CLAUDE.md beside it"]);
    expect(problems(checkCompanion(G, "@AGENTS.md\nmore"))).toHaveLength(1);
  });
});

describe("checkHeadings", () => {
  it("passes the agreed title and seven sections in order", () => {
    expect(checkHeadings(G, DIR, guide())).toEqual([]);
  });
  it("fails a wrong title", () => {
    const text = guide().replace(guideTitle(DIR), "# Packages x");
    expect(problems(checkHeadings(G, DIR, text))).toEqual([
      `must start with the line ${guideTitle(DIR)}`,
    ]);
  });
  it("fails a missing section", () => {
    const text = guide().replace("## Layout\n", "");
    expect(problems(checkHeadings(G, DIR, text))).toEqual(['has no "## Layout" section']);
  });
  it("fails sections out of order", () => {
    const text = guide()
      .replace("## Layout", "## TEMP")
      .replace("## Conventions", "## Layout")
      .replace("## TEMP", "## Conventions");
    expect(problems(checkHeadings(G, DIR, text))[0]).toMatch(/out of order/);
  });
  it("fails an extra section, and ignores a heading inside a code block", () => {
    expect(problems(checkHeadings(G, DIR, `${guide()}\n## Notes\n`))[0]).toMatch(
      /not one of the agreed seven/,
    );
    expect(checkHeadings(G, DIR, `${guide()}\n\`\`\`\n## Notes\n\`\`\`\n`)).toEqual([]);
  });
});

describe("checkLength", () => {
  it("fails a guide over the limit and names the limit", () => {
    const text = "line\n".repeat(GUIDE_LIMIT + 1);
    expect(problems(checkLength(G, text, GUIDE_LIMIT))).toEqual([
      `is ${GUIDE_LIMIT + 1} lines long; the limit is ${GUIDE_LIMIT}`,
    ]);
    expect(checkLength(G, "line\n".repeat(GUIDE_LIMIT), GUIDE_LIMIT)).toEqual([]);
  });
});

describe("words and links", () => {
  it("reads code spans and fenced blocks word by word", () => {
    const text =
      "Run `psql -f supabase/dev/rls-check.sql` now.\n```sh\npnpm --filter=@plumbwell/db gen\n```\n";
    expect(codeWords(text)).toEqual([
      "psql",
      "-f",
      "supabase/dev/rls-check.sql",
      "pnpm",
      "@plumbwell/db",
      "gen",
    ]);
  });
  it("trims punctuation and line numbers", () => {
    expect(cleanWord("(packages/x/src/index.ts:12),")).toBe("packages/x/src/index.ts");
  });
  it("cuts a path at its first wildcard or placeholder", () => {
    expect(fixedPrefix("apps/web/src/features/*/server")).toBe("apps/web/src/features");
    expect(fixedPrefix("openspec/changes/<name>/design.md")).toBe("openspec/changes");
  });
  it("finds link targets outside code, without anchors or outside links", () => {
    expect(linkTargets("[a](../docs/x.md#top) [b](https://x.y) `[c](no.md)`")).toEqual([
      "../docs/x.md",
    ]);
  });
});

describe("checkPaths", () => {
  it("passes paths that exist, wildcards with a real prefix, and code that is not a path", () => {
    const text = guide({
      body: "`packages/x/src/index.ts`, `supabase/dev/*.sql`, `pnpm check`, `@plumbwell/db`, `/tmp/x`, `package.json`",
    });
    expect(checkPaths(G, DIR, text, listing)).toEqual([]);
  });
  it("fails a path that does not exist, in a span or in a fenced block", () => {
    const text = guide({ body: "`supabase/dev/gone.sql`\n```\nnode docs/missing/run.mjs\n```" });
    expect(problems(checkPaths(G, DIR, text, listing))).toEqual([
      "names supabase/dev/gone.sql, which does not exist",
      "names docs/missing/run.mjs, which does not exist",
    ]);
  });
  it("fails a path written from the guide's own directory", () => {
    expect(problems(checkPaths(G, DIR, guide({ body: "`src/index.ts`" }), listing))).toEqual([
      "names src/index.ts; write paths from the repository root",
    ]);
  });
  it("resolves links from the guide's directory", () => {
    expect(
      checkPaths(G, DIR, guide({ body: "[d](../../docs/build/decisions.md)" }), listing),
    ).toEqual([]);
    expect(
      problems(checkPaths(G, DIR, guide({ body: "[d](../docs/build/decisions.md)" }), listing)),
    ).toEqual(["links to ../docs/build/decisions.md, which does not exist"]);
  });
  it("accepts a planned path only while its change is open and the path is still missing", () => {
    const open = guide({ body: "`apps/api` (planned: `separate-api-app`)" });
    expect(checkPaths(G, DIR, open, listing)).toEqual([]);
    const closed = guide({ body: "`apps/api` (planned: `add-something-archived`)" });
    expect(problems(checkPaths(G, DIR, closed, listing))[0]).toMatch(/not an open change/);
    const built = guide({ body: "`supabase/dev` (planned: `separate-api-app`)" });
    expect(problems(checkPaths(G, DIR, built, listing))[0]).toMatch(/exists now; drop the marker/);
  });
});

describe("checkSkills", () => {
  it("passes a repository skill with Load and an outside skill with the session wording", () => {
    const text = guide({
      skills: [
        "- `plumbwell-frontend`: Load it.",
        "- `supabase:supabase`: if your session has it, before SQL.",
      ],
    });
    expect(checkSkills(G, text, listing)).toEqual([]);
  });
  it("fails an unknown skill and the wrong wording", () => {
    const text = guide({
      skills: ["- `made-up`: Load it.", "- `plumbwell-frontend`: use it.", "- `context7`: always."],
    });
    expect(problems(checkSkills(G, text, listing))).toEqual([
      "names the skill made-up, which is neither in .agents/skills nor in the parent's outside list",
      'names the repository skill plumbwell-frontend without starting its line with "Load"',
      'names the outside skill context7 without starting its line with "if your session has it"',
    ]);
  });
  it("fails a guide with no Skills list", () => {
    const text = guide().replace("### Skills", "### Reading");
    expect(problems(checkSkills(G, text, listing))).toEqual([
      'has no "### Skills" list under "## Before you work here"',
    ]);
  });
  it("checks plugin skills and OpenSpec commands named anywhere", () => {
    const text = guide({
      body: "`supabase:nope`, `/openspec-propose`, `/openspec-nope`, `ingest:nps`",
    });
    expect(problems(checkSkills(G, text, listing))).toEqual([
      "names the skill supabase:nope, which is not in the parent's outside list",
      "names the command /openspec-nope, which is not a repository skill",
    ]);
  });
});

describe("pathExists and the extra path rules", () => {
  it("checks the part after a * and reads [id] literally", () => {
    expect(pathExists("packages/x/src/types/*/gates.ts", listing)).toBe(true);
    expect(pathExists("packages/x/src/types/*/gone.ts", listing)).toBe(false);
    expect(pathExists("apps/web/api/e/[id].ts", listing)).toBe(true);
    expect(pathExists("apps/web/api/e/[id]-gone.ts", listing)).toBe(false);
    expect(pathExists("openspec/changes/<name>/design.md", listing)).toBe(true);
  });
  it("checks ./ and ../ paths from the guide's directory, not subpath names", () => {
    const text = guide({ body: "`./src/index.ts`, `../gone/x.ts`, `./judge`" });
    expect(problems(checkPaths(G, DIR, text, listing))).toEqual([
      "names ../gone/x.ts, which does not exist from packages/x",
    ]);
  });
  it("needs the skill wording straight after the name", () => {
    const text = guide({
      skills: ["- `plumbwell-frontend`: if your session has it, do not load."],
    });
    expect(problems(checkSkills(G, text, listing))[0]).toMatch(
      /without starting its line with "Load"/,
    );
  });
});

describe("commands", () => {
  const scripts = {
    root: new Set(["check", "guides:check", "spec"]),
    packages: new Map([["@plumbwell/x", new Set(["typecheck", "gen"])]]),
  };
  it("finds pnpm calls in spans and fenced blocks, past settings and flags", () => {
    const text =
      "`OPENSPEC_TELEMETRY=0 pnpm check` and\n```sh\npnpm -s --filter @plumbwell/x gen && pnpm exec vitest run x\n```\n`pnpm <script>`";
    expect(pnpmCalls(text)).toEqual([
      { pkg: null, script: "check" },
      { pkg: "@plumbwell/x", script: "gen" },
    ]);
  });
  it("passes scripts that exist and fails ones that do not", () => {
    const ok = guide({
      body: "`pnpm guides:check`, `pnpm --filter @plumbwell/x typecheck`, `pnpm spec validate x`",
    });
    expect(checkCommands(G, ok, scripts)).toEqual([]);
    const bad = guide({
      body: "`pnpm guides:fix`, `pnpm --filter @plumbwell/x nope`, `pnpm --filter @plumbwell/y gen`",
    });
    expect(problems(checkCommands(G, bad, scripts))).toEqual([
      "runs pnpm guides:fix, which is not a script in the root package.json",
      "runs pnpm --filter @plumbwell/x nope, which is not a script of @plumbwell/x",
      "runs pnpm --filter @plumbwell/y, which is not a workspace package",
    ]);
  });
});

describe("the parent", () => {
  const parent = [
    "# Guide for coding agents",
    "## Directory guides",
    "| Guide | Read it when |",
    "|---|---|",
    "| [`packages/x`](packages/x/AGENTS.md) | You work on x |",
    "## Outside skills",
    "| Skill | From | Use it for |",
    "|---|---|---|",
    "| `writing-plans`, `executing-plans` | Superpowers | Steps |",
    "| `context7` | A tool | Docs |",
  ].join("\n");
  it("reads the guide table and the outside skills", () => {
    expect(parseGuideTable(parent)).toEqual(["packages/x"]);
    expect(parseOutsideSkills(parent)).toEqual(["writing-plans", "executing-plans", "context7"]);
    expect(checkParentSections("AGENTS.md", parent)).toEqual([]);
  });
  it("fails a row whose text and link differ, or a guide listed twice", () => {
    const rows = [
      "## Directory guides",
      "| Guide | Read it when |",
      "|---|---|",
      "| [`evals`](scripts/AGENTS.md) | x |",
      "| [`docs`](docs/AGENTS.md) | x |",
      "| [`docs`](docs/AGENTS.md) | x |",
    ].join("\n");
    expect(problems(checkGuideTable("AGENTS.md", rows))).toEqual([
      "has a row whose text evals links to scripts",
      "lists docs twice",
    ]);
  });
  it("fails missing sections", () => {
    expect(problems(checkParentSections("AGENTS.md", "# x\n## Directory guides\n"))).toEqual([
      'has no "## Outside skills" section',
    ]);
  });
  it("compares the table, the guides on disk and the working directories both ways", () => {
    expect(compareGuides("AGENTS.md", { table: ["a"], onDisk: ["a"], required: ["a"] })).toEqual(
      [],
    );
    expect(
      compareGuides("AGENTS.md", { table: ["a", "c"], onDisk: ["a", "d/e"], required: ["a", "b"] }),
    ).toEqual([
      { guide: "b/AGENTS.md", problem: "is missing: every working directory has a guide" },
      { guide: "AGENTS.md", problem: 'does not list the guide of b in "Directory guides"' },
      { guide: "AGENTS.md", problem: "lists c, which has no guide" },
      {
        guide: "d/e/AGENTS.md",
        problem: "is not in a working directory; describe this folder in its directory's guide",
      },
    ]);
  });
});

describe("repoTree: the repository as Git sees it", () => {
  // Files from `git ls-files --cached --others --exclude-standard`: apps/native/www (gitignored
  // build output) is not in the list even when it exists on disk after `build:web`.
  const tree = repoTree([
    "package.json",
    "apps/native/package.json",
    "apps/native/AGENTS.md",
    "apps/native/scripts/build-web.mjs",
    ".agents/skills/x/SKILL.md",
    ".agents/AGENTS.md",
    "",
  ]);
  const listingFromGit = {
    topLevel: tree.topLevel,
    exists: tree.exists,
    dirEntries: tree.dirEntries,
    repoSkills: new Set(),
    outsideSkills: new Set(),
    openChanges: new Set(),
  };
  it("knows files, folders and their entries", () => {
    expect([...tree.topLevel].sort()).toEqual([".agents", "apps", "package.json"]);
    expect(tree.exists("apps/native/scripts")).toBe(true);
    expect(tree.exists("apps/native/www")).toBe(false);
    expect(tree.subdirs("apps")).toEqual(["native"]);
    expect(tree.guideDirs()).toEqual(["apps/native"]);
  });

  it("does not count a template's own AGENTS.md as a guide", () => {
    const withTemplate = repoTree(["templates/AGENTS.md", "templates/default/AGENTS.md"]);
    expect(withTemplate.guideDirs()).toEqual(["templates"]);
  });
  it("ignores an untracked build folder whose name a guide mentions", () => {
    const text = "`www/` is ignored; `apps/native/scripts/build-web.mjs` writes it.";
    expect(checkPaths("apps/native/AGENTS.md", "apps/native", text, listingFromGit)).toEqual([]);
  });
});

describe("presentPaths: a path deleted but not yet committed is gone", () => {
  it("drops listed paths that are not on disk, so their folder goes too", () => {
    const listed = [
      "AGENTS.md",
      "openspec/changes/x/proposal.md",
      "openspec/changes/archive/2026-12-02-x/proposal.md",
      "",
    ];
    const onDisk = new Set(["AGENTS.md", "openspec/changes/archive/2026-12-02-x/proposal.md"]);
    const tree = repoTree(presentPaths(listed, (p) => onDisk.has(p)));
    expect(tree.exists("openspec/changes/x")).toBe(false);
    expect(tree.subdirs("openspec/changes")).toEqual(["archive"]);
    expect(tree.exists("openspec/changes/archive/2026-12-02-x/proposal.md")).toBe(true);
  });
});

describe("commands: --filter=<package>", () => {
  it("reads --filter=<package> and -F=<package> like --filter <package>", () => {
    expect(pnpmCalls("`pnpm --filter=@plumbwell/x gen`, `pnpm -F=@plumbwell/x typecheck`")).toEqual(
      [
        { pkg: "@plumbwell/x", script: "gen" },
        { pkg: "@plumbwell/x", script: "typecheck" },
      ],
    );
  });
});

describe("checkReading", () => {
  const withReading =
    "# x\n\n## Before you work here\n\n- `docs/conventions.md`\n\n## Conventions\n";
  const without =
    "# x\n\n## Before you work here\n\n- nothing\n\n## Conventions\n`docs/conventions.md`\n";
  it("passes a guide that names the conventions before the work", () => {
    expect(checkReading("a/AGENTS.md", withReading)).toEqual([]);
  });
  it("fails a guide that names them only elsewhere", () => {
    expect(checkReading("a/AGENTS.md", without).map((p) => p.problem)).toEqual([
      'does not name docs/conventions.md under "Before you work here"',
    ]);
  });
});
