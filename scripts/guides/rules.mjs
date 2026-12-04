// The rules for the agent guides (AGENTS.md in every working directory), as pure functions.
// No file access here: check.mjs reads the files and hands each rule text and a listing.
// Carried over from the owner's WildSignal repository, where its design was first written down.
//
// A listing is:
//   { topLevel: Set<string>,            names at the repository root (no node_modules, no .git)
//     exists: (path) => boolean,        path from the repository root
//     dirEntries: (dir) => Set<string>, names inside a directory (from the root)
//     repoSkills: Set<string>,          folders under .agents/skills that hold a SKILL.md
//     outsideSkills: Set<string>,       names in the parent's "Outside skills" table
//     openChanges: Set<string> }        folders under openspec/changes, archive left out
// A problem is { guide, problem }, where guide is the guide's path from the root.
import { posix } from "node:path";

/** Working directories that are not workspaces. Workspaces are found on disk (WORKSPACE_ROOTS). */
export const WORKING_DIRECTORIES_FIXED = [
  "skills",
  "library",
  "conventions",
  "plugins",
  "templates",
  "docs",
  "openspec",
  "scripts",
];
/** Every folder under these that holds a package.json is a working directory. */
export const WORKSPACE_ROOTS = ["packages"];

export const HEADINGS = [
  "What this directory is for",
  "Layout",
  "Before you work here",
  "Conventions",
  "Testing here",
  "How it connects",
  "When to change this guide",
];
export const GUIDE_LIMIT = 150;
export const PARENT_LIMIT = 220;
export const PARENT_SECTIONS = ["Directory guides", "Outside skills"];
const LOAD_WORDING = /^load\b/i;
const OUTSIDE_WORDING = /^if your session has it\b/i;

/** The working directories: the workspaces found on disk, then the fixed list. */
export function workingDirectories(workspaces) {
  return [...[...workspaces].sort(), ...WORKING_DIRECTORIES_FIXED];
}

export function guideTitle(dir) {
  return `# Guide for agents: \`${dir}\``;
}

/** The file beside each guide must be the single line `@AGENTS.md`. */
export function checkCompanion(guide, text) {
  if (text === undefined) return [{ guide, problem: "has no CLAUDE.md beside it" }];
  if (text.trim() !== "@AGENTS.md")
    return [{ guide, problem: "its CLAUDE.md must hold only the line @AGENTS.md" }];
  return [];
}

export function lineCount(text) {
  const lines = text.split("\n");
  if (lines.at(-1) === "") lines.pop();
  return lines.length;
}

export function checkLength(guide, text, limit) {
  const n = lineCount(text);
  return n > limit ? [{ guide, problem: `is ${n} lines long; the limit is ${limit}` }] : [];
}

/** What every directory guide must send its reader to, under "Before you work here". */
export const REQUIRED_READING = ["docs/conventions.md"];

/** A directory guide names each required document in its "Before you work here" section. */
export function checkReading(guide, text, required = REQUIRED_READING) {
  const body = section(text, "Before you work here") ?? "";
  return required
    .filter((path) => !body.includes(path))
    .map((path) => ({ guide, problem: `does not name ${path} under "Before you work here"` }));
}

/** Lines with a flag for whether each sits inside a fenced code block (the fence lines count as inside). */
function classifyLines(text) {
  let fenced = false;
  return text.split("\n").map((line) => {
    const isFence = /^\s*(```|~~~)/.test(line);
    if (isFence) {
      fenced = !fenced;
      return { line, fenced: true };
    }
    return { line, fenced };
  });
}

/** The `## ` headings outside code, in order. */
export function headings(text) {
  return classifyLines(text)
    .filter((l) => !l.fenced && l.line.startsWith("## "))
    .map((l) => l.line.slice(3).trim());
}

/** The body of one `## ` section (outside code), or undefined when there is none. */
export function section(text, name) {
  const out = [];
  let inside = false;
  let found = false;
  for (const l of classifyLines(text)) {
    if (!l.fenced && l.line.startsWith("## ")) {
      inside = l.line.slice(3).trim() === name;
      if (inside) found = true;
      continue;
    }
    if (inside) out.push(l.line);
  }
  return found ? out.join("\n") : undefined;
}

export function checkHeadings(guide, dir, text) {
  const problems = [];
  const first = text.split("\n")[0];
  if (first !== guideTitle(dir))
    problems.push({ guide, problem: `must start with the line ${guideTitle(dir)}` });
  const found = headings(text);
  for (const h of HEADINGS)
    if (!found.includes(h)) problems.push({ guide, problem: `has no "## ${h}" section` });
  for (const h of found)
    if (!HEADINGS.includes(h))
      problems.push({
        guide,
        problem: `has a section "## ${h}" that is not one of the agreed seven`,
      });
  const known = found.filter((h) => HEADINGS.includes(h));
  const expected = HEADINGS.filter((h) => known.includes(h));
  if (known.join("|") !== expected.join("|") || new Set(known).size !== known.length)
    problems.push({
      guide,
      problem: `has its sections out of order; the order is: ${HEADINGS.join(", ")}`,
    });
  return problems;
}

const INLINE_CODE = /(`+)(.+?)\1/g;
const PLANNED = /`([^`]+)` \(planned: `([^`]+)`\)/g;

/** Paths marked as planned: `path` (planned: `change`). */
export function plannedPaths(text) {
  const out = [];
  for (const l of classifyLines(text)) {
    if (l.fenced) continue;
    for (const m of l.line.matchAll(PLANNED)) out.push({ path: m[1], change: m[2] });
  }
  return out;
}

/** Every whitespace-separated word inside inline code and fenced blocks, planned markers left out. */
export function codeWords(text) {
  const words = [];
  for (const l of classifyLines(text)) {
    if (l.fenced) {
      if (!/^\s*(```|~~~)/.test(l.line)) words.push(...l.line.split(/\s+/));
      continue;
    }
    const line = l.line.replace(PLANNED, " ");
    for (const m of line.matchAll(INLINE_CODE)) words.push(...m[2].split(/\s+/));
  }
  return words.map(cleanWord).filter((w) => w.length > 0);
}

export function cleanWord(word) {
  let w = word.includes("=") ? word.slice(word.lastIndexOf("=") + 1) : word;
  w = w.replace(/^[("'`<[]+/, "").replace(/[)"'`,;.:>\]]+$/, "");
  return w.replace(/:\d+(:\d+)?$/, "");
}

/** Markdown link targets outside code, without their #anchor; outside links left out. */
export function linkTargets(text) {
  const out = [];
  for (const l of classifyLines(text)) {
    if (l.fenced) continue;
    const line = l.line.replace(INLINE_CODE, " ");
    for (const m of line.matchAll(/\]\(([^)\s]+)\)/g)) {
      const target = m[1];
      if (/^(https?:|mailto:|#)/.test(target)) continue;
      out.push(target.split("#")[0]);
    }
  }
  return out;
}

// `[` is not a wildcard: route files such as `[id].ts` are checked by their literal name.
const WILDCARD = /[*<{$]/;
const PLACEHOLDER = /[<{$]/;

/** The part of a path before its first wildcard or placeholder segment. */
export function fixedPrefix(path) {
  const segments = path.split("/").filter((s) => s.length > 0);
  const cut = segments.findIndex((s) => WILDCARD.test(s));
  return (cut === -1 ? segments : segments.slice(0, cut)).join("/");
}

/** A code word is a repository path when its first segment is a top-level entry and it names more than that entry. */
export function isRepoPath(word, topLevel) {
  if (word.startsWith("/") || word.startsWith("@") || word.includes("://")) return false;
  const first = word.split("/")[0];
  if (!topLevel.has(first)) return false;
  return word.includes("/") || first.includes(".");
}

/**
 * True when a path from the repository root exists. A `*` segment matches any entry (so the part
 * after it is checked too); a `**`, `<placeholder>`, `{a,b}` or `$VAR` segment ends the check, and
 * what came before it must exist.
 */
export function pathExists(path, listing) {
  const segments = path.split("/").filter((x) => x.length > 0);
  let current = ["."];
  for (const segment of segments) {
    if (segment === "**" || PLACEHOLDER.test(segment)) return current.length > 0;
    const next = [];
    for (const dir of current) {
      if (segment.includes("*")) {
        const re = new RegExp(`^${segment.replace(/[.+?^()|\\]/g, "\\$&").replace(/\*/g, ".*")}$`);
        for (const name of listing.dirEntries(dir)) if (re.test(name)) next.push(join(dir, name));
      } else if (listing.exists(join(dir, segment))) next.push(join(dir, segment));
    }
    if (next.length === 0) return false;
    current = next;
  }
  return true;
}

function join(dir, name) {
  return dir === "." ? name : `${dir}/${name}`;
}

export function checkPaths(guide, dir, text, listing) {
  const problems = [];
  const own = dir === "." ? new Set() : listing.dirEntries(dir);
  const seen = new Set();
  for (const word of codeWords(text)) {
    if (seen.has(word)) continue;
    seen.add(word);
    if (/^\.\.?\//.test(word) && /\/|\.\w+$/.test(word.replace(/^(\.\.?\/)+/, ""))) {
      const path = posix.normalize(posix.join(dir, word)).replace(/\/$/, "");
      if (path.startsWith("..") || !pathExists(path, listing))
        problems.push({ guide, problem: `names ${word}, which does not exist from ${dir}` });
      continue;
    }
    if (isRepoPath(word, listing.topLevel)) {
      if (!pathExists(word, listing))
        problems.push({ guide, problem: `names ${word}, which does not exist` });
      continue;
    }
    const first = word.split("/")[0];
    if (word.includes("/") && !listing.topLevel.has(first) && own.has(first))
      problems.push({ guide, problem: `names ${word}; write paths from the repository root` });
  }
  for (const target of linkTargets(text)) {
    const path = posix.normalize(posix.join(dir, target)).replace(/\/$/, "");
    if (path.startsWith("..") || !pathExists(path || ".", listing))
      problems.push({ guide, problem: `links to ${target}, which does not exist` });
  }
  for (const { path, change } of plannedPaths(text)) {
    if (!listing.openChanges.has(change))
      problems.push({
        guide,
        problem: `marks ${path} as planned by ${change}, which is not an open change; update the guide`,
      });
    else if (isRepoPath(path, listing.topLevel) && listing.exists(path))
      problems.push({
        guide,
        problem: `marks ${path} as planned, but it exists now; drop the marker`,
      });
  }
  return problems;
}

// pnpm's own commands, which run no package script; `exec` and `dlx` run a binary, not checked.
const PNPM_BUILTINS = new Set([
  "install",
  "i",
  "add",
  "remove",
  "update",
  "audit",
  "exec",
  "dlx",
  "why",
  "list",
  "ls",
  "outdated",
  "store",
  "-v",
  "--version",
]);

/** Every `pnpm` call in code: { pkg (null for the root), script }, built-ins and placeholders left out. */
export function pnpmCalls(text) {
  const chunks = [];
  for (const l of classifyLines(text)) {
    if (l.fenced) {
      if (!/^\s*(```|~~~)/.test(l.line)) chunks.push(l.line);
      continue;
    }
    for (const m of l.line.replace(PLANNED, " ").matchAll(INLINE_CODE)) chunks.push(m[2]);
  }
  const calls = [];
  for (const chunk of chunks) {
    for (const part of chunk.split(/&&|\|\||;|\||\$\(|\(|\)/)) {
      const words = part
        .trim()
        .split(/\s+/)
        .flatMap((w) => {
          const m = w.match(/^(--filter|-F)=(.+)$/);
          return m ? ["--filter", m[2]] : [w];
        })
        .map((w) => (/[<>{}$]/.test(w) ? w : cleanWord(w)))
        .filter((w) => w.length > 0);
      let i = words.indexOf("pnpm");
      if (i === -1) continue;
      let pkg = null;
      i += 1;
      while (i < words.length && words[i].startsWith("-")) {
        if (words[i] === "--filter" || words[i] === "-F") {
          pkg = words[i + 1] ?? null;
          i += 2;
        } else i += 1;
      }
      let script = words[i];
      if (script === "run") script = words[i + 1];
      if (
        !script ||
        PNPM_BUILTINS.has(script) ||
        /[<>{}$]/.test(script) ||
        (pkg && /[<>{}$]/.test(pkg))
      )
        continue;
      calls.push({ pkg, script });
    }
  }
  return calls;
}

/** `pnpm <script>` must be a root script; `pnpm --filter <package> <script>` a script of that package. */
export function checkCommands(guide, text, scripts) {
  const problems = [];
  const seen = new Set();
  for (const { pkg, script } of pnpmCalls(text)) {
    const key = `${pkg ?? ""} ${script}`;
    if (seen.has(key)) continue;
    seen.add(key);
    if (pkg === null) {
      if (!scripts.root.has(script))
        problems.push({
          guide,
          problem: `runs pnpm ${script}, which is not a script in the root package.json`,
        });
    } else if (!scripts.packages.has(pkg)) {
      problems.push({
        guide,
        problem: `runs pnpm --filter ${pkg}, which is not a workspace package`,
      });
    } else if (!scripts.packages.get(pkg).has(script)) {
      problems.push({
        guide,
        problem: `runs pnpm --filter ${pkg} ${script}, which is not a script of ${pkg}`,
      });
    }
  }
  return problems;
}

/** The names in the "### Skills" list of "Before you work here": the first code span of each bullet. */
export function skillBullets(text) {
  const before = section(text, "Before you work here");
  if (before === undefined) return undefined;
  const lines = before.split("\n");
  const start = lines.findIndex((l) => l.trim() === "### Skills");
  if (start === -1) return undefined;
  const bullets = [];
  for (const line of lines.slice(start + 1)) {
    if (line.startsWith("### ")) break;
    if (!line.startsWith("- ")) continue;
    const m = line.match(/^- `([^`]+)`:?\s*(.*)$/);
    bullets.push({ name: m ? m[1] : undefined, line, rest: m ? m[2] : "" });
  }
  return bullets;
}

/** Plugin prefixes (supabase, vercel) taken from the outside-skills list. */
function pluginPrefixes(outside) {
  return new Set([...outside].filter((s) => s.includes(":")).map((s) => s.split(":")[0]));
}

export function checkSkills(guide, text, listing, { requireList = true } = {}) {
  const problems = [];
  const bullets = skillBullets(text);
  if (bullets === undefined) {
    if (requireList)
      problems.push({ guide, problem: 'has no "### Skills" list under "## Before you work here"' });
  } else {
    for (const { name, line, rest } of bullets) {
      if (name === undefined) {
        problems.push({
          guide,
          problem: `has a Skills bullet that does not start with a name in backticks: ${line}`,
        });
      } else if (listing.repoSkills.has(name)) {
        if (!LOAD_WORDING.test(rest))
          problems.push({
            guide,
            problem: `names the repository skill ${name} without starting its line with "Load"`,
          });
      } else if (listing.outsideSkills.has(name)) {
        if (!OUTSIDE_WORDING.test(rest))
          problems.push({
            guide,
            problem: `names the outside skill ${name} without starting its line with "if your session has it"`,
          });
      } else {
        problems.push({
          guide,
          problem: `names the skill ${name}, which is neither in .agents/skills nor in the parent's outside list`,
        });
      }
    }
  }
  const plugins = pluginPrefixes(listing.outsideSkills);
  const seen = new Set();
  for (const word of codeWords(text)) {
    if (seen.has(word)) continue;
    seen.add(word);
    const plugin = word.match(/^([a-z0-9-]+):[a-z0-9-]+$/);
    if (plugin && plugins.has(plugin[1]) && !listing.outsideSkills.has(word))
      problems.push({
        guide,
        problem: `names the skill ${word}, which is not in the parent's outside list`,
      });
    const slash = word.match(/^\/(openspec[a-z0-9-]*)$/);
    if (slash && !listing.repoSkills.has(slash[1]))
      problems.push({
        guide,
        problem: `names the command ${word}, which is not a repository skill`,
      });
  }
  return problems;
}

/** Table rows of a section: the cells of each line that starts with "|", header and rule left out. */
function tableRows(body) {
  const rows = body
    .split("\n")
    .filter((l) => l.trim().startsWith("|"))
    .map((l) =>
      l
        .trim()
        .replace(/^\||\|$/g, "")
        .split("|")
        .map((c) => c.trim()),
    );
  return rows.slice(2);
}

/** The directories the parent's "Directory guides" table links to (`dir/AGENTS.md`). */
export function parseGuideTable(text) {
  const body = section(text, "Directory guides");
  if (body === undefined) return undefined;
  return tableRows(body).flatMap((cells) => {
    const m = (cells[0] ?? "").match(/\]\(([^)]+)\/AGENTS\.md\)/);
    return m ? [m[1]] : [];
  });
}

/** Each row of the parent's table links to the guide its text names, and no guide is listed twice. */
export function checkGuideTable(parent, text) {
  const body = section(text, "Directory guides");
  if (body === undefined) return [];
  const problems = [];
  const seen = new Set();
  for (const cells of tableRows(body)) {
    const m = (cells[0] ?? "").match(/^\[`([^`]+)`\]\(([^)]+)\/AGENTS\.md\)$/);
    if (!m) {
      problems.push({
        parent,
        problem: `has a "Directory guides" row that is not [\`dir\`](dir/AGENTS.md): ${cells[0]}`,
      });
      continue;
    }
    if (m[1] !== m[2])
      problems.push({ parent, problem: `has a row whose text ${m[1]} links to ${m[2]}` });
    if (seen.has(m[2])) problems.push({ parent, problem: `lists ${m[2]} twice` });
    seen.add(m[2]);
  }
  return problems.map((p) => ({ guide: p.parent, problem: p.problem }));
}

/** The names in the first cell of each row of the parent's "Outside skills" table. */
export function parseOutsideSkills(text) {
  const body = section(text, "Outside skills");
  if (body === undefined) return undefined;
  return tableRows(body).flatMap((cells) =>
    [...(cells[0] ?? "").matchAll(/`([^`]+)`/g)].map((m) => m[1]),
  );
}

export function checkParentSections(guide, text) {
  const found = headings(text);
  return PARENT_SECTIONS.filter((s) => !found.includes(s)).map((s) => ({
    guide,
    problem: `has no "## ${s}" section`,
  }));
}

/** The parent's table, the guides on disk and the working directories must name the same directories. */
export function compareGuides(parent, { table, onDisk, required }) {
  const problems = [];
  const t = new Set(table);
  const d = new Set(onDisk);
  const r = new Set(required);
  for (const dir of r) {
    if (!d.has(dir))
      problems.push({
        guide: `${dir}/AGENTS.md`,
        problem: "is missing: every working directory has a guide",
      });
    if (!t.has(dir))
      problems.push({
        guide: parent,
        problem: `does not list the guide of ${dir} in "Directory guides"`,
      });
  }
  for (const dir of t)
    if (!r.has(dir) && !d.has(dir))
      problems.push({ guide: parent, problem: `lists ${dir}, which has no guide` });
  for (const dir of d)
    if (!r.has(dir))
      problems.push({
        guide: `${dir}/AGENTS.md`,
        problem: "is not in a working directory; describe this folder in its directory's guide",
      });
  return problems;
}

/**
 * The paths Git lists that are also on disk. `git ls-files --cached` keeps a tracked file removed
 * from the working copy until the removal is committed, so without this an archive (a moved
 * folder) passes before its commit and fails after it (tidy-shared-rules).
 */
export function presentPaths(paths, isOnDisk) {
  return paths.filter((path) => path && isOnDisk(path));
}

/**
 * The repository as Git sees it, from a list of file paths (`git ls-files --cached --others
 * --exclude-standard`, filtered by presentPaths): ignored build output, `node_modules`, `dist`
 * and the like never count. Returns the parts of a listing that come from the file tree, and
 * helpers for check.mjs.
 */
export function repoTree(paths) {
  const files = new Set();
  const children = new Map([[".", new Set()]]);
  for (const path of paths) {
    if (!path) continue;
    files.add(path);
    const segments = path.split("/");
    let parent = ".";
    for (let i = 0; i < segments.length; i++) {
      const here = segments.slice(0, i + 1).join("/");
      if (!children.has(parent)) children.set(parent, new Set());
      children.get(parent).add(segments[i]);
      if (i < segments.length - 1 && !children.has(here)) children.set(here, new Set());
      parent = here;
    }
  }
  const isDir = (p) => children.has(p) && p !== ".";
  return {
    topLevel: new Set(children.get(".")),
    exists: (p) => p === "." || files.has(p) || isDir(p),
    dirEntries: (dir) => new Set(children.get(dir) ?? []),
    /** Sub-folders of a folder. */
    subdirs: (dir) =>
      [...(children.get(dir) ?? [])].filter((n) => isDir(dir === "." ? n : `${dir}/${n}`)),
    /** Folders (other than the root) holding an AGENTS.md, outside dot-folders and template contents. */
    guideDirs: () =>
      [...files]
        .filter((f) => f.endsWith("/AGENTS.md") && !f.split("/").some((s) => s.startsWith(".")))
        // A template's own AGENTS.md is a product file that ships to users, not a guide to this repository.
        .filter((f) => !/^templates\/[^/]+\//.test(f))
        .map((f) => f.slice(0, -"/AGENTS.md".length)),
  };
}
