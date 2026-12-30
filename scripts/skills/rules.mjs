// The rules for a skill's file (decision record 0012, the cheapest layer), as pure functions.
// No file access here: check.mjs reads the repository and hands each rule its text.
//
// They enforce that every agent can load a skill, that what it names exists, that it reaches the
// app unchanged, and that it speaks to every agent. The format is the published Agent Skills
// standard, read again on 30 December 2026: https://agentskills.io/specification
//
// A skill is { folder, name, files }: its folder from the repository's root, the folder's own name,
// and a Map of every file in it (path inside the skill to text).
// A problem is { file, line?, problem }.
import { posix } from "node:path";
import { findLeaks } from "../harness/scrub.mjs";

export const NAME_LIMIT = 64;
export const DESCRIPTION_LIMIT = 1024;
export const LINE_LIMIT = 500;
/** Warnings: a description every session carries, and a body an agent reads whole. */
export const DESCRIPTION_AIM = 300;
export const BODY_TOKENS_AIM = 5000;
/** The standard's fields, less `allowed-tools`: it is experimental and lists one agent's tools. */
export const FIELDS = ["name", "description", "license", "compatibility", "metadata"];
/** The options the frame takes for every command. */
export const FRAME_FLAGS = ["--json", "--debug", "--help", "--version"];

/** What allows a word of one agent on a line, with the reason in it. */
export const EXCEPTION = /<!-- one-agent: \S[^>]*-->/;

/**
 * Splits a SKILL.md into its header and body. The header is `key: value` lines; a line that starts
 * with a space belongs to the field above it.
 * Returns { fields: Map, body, problems: string[] }.
 */
export function parseSkill(text) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const fields = new Map();
  const end = lines.indexOf("---", 1);
  if (lines[0] !== "---" || end === -1)
    return { fields, body: text, problems: ["has no header between two lines of ---"] };
  const problems = [];
  let last;
  for (const line of lines.slice(1, end)) {
    if (line.trim() === "") continue;
    const m = line.match(/^([A-Za-z][\w-]*):(?: (.*))?$/);
    if (m) {
      last = m[1];
      if (fields.has(last)) problems.push(`has the field ${last} twice in its header`);
      const value = (m[2] ?? "").trim();
      const quoted = value.match(/^(["'])(.*)\1$/);
      // An agent's reader stops at ": " or " #" in a value with no quotes.
      if (!quoted && (/:\s| #/.test(value) || /^[[{&*!|>%@`"']/.test(value)))
        problems.push(`has a value for ${last} that must be put in quotes`);
      fields.set(last, quoted ? quoted[2] : value);
    } else if (/^\s/.test(line) && last === "metadata") {
      fields.set(last, `${fields.get(last)}${line.trim()}\n`);
    } else {
      problems.push(`has a line in its header that is not "key: value": ${line.trim()}`);
    }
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

/** The header, the name, the description and the length of one skill. */
export function checkFormat({ folder, name, files }, { prefix = "" } = {}) {
  const file = `${folder}/SKILL.md`;
  const text = files.get("SKILL.md");
  if (text === undefined) return [{ file: folder, problem: "has no SKILL.md" }];
  const { fields, body, problems } = parseSkill(text);
  const out = problems.map((problem) => ({ file, problem }));
  const say = (problem) => out.push({ file, problem });

  const own = fields.get("name") ?? "";
  if (own === "") say("has no name in its header");
  else {
    if (own !== name) say(`has the name ${own} and is in the folder ${name}; make them the same`);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(own))
      say(`has the name ${own}; use lower case letters, digits and single hyphens`);
    if (own.length > NAME_LIMIT)
      say(`has a name of ${own.length} characters; the limit is ${NAME_LIMIT}`);
    if (!own.startsWith(prefix)) say(`has the name ${own}; a skill here starts with ${prefix}`);
  }
  const description = fields.get("description") ?? "";
  if (description === "") say("has no description in its header");
  else {
    if (description.length > DESCRIPTION_LIMIT)
      say(
        `has a description of ${description.length} characters; the limit is ${DESCRIPTION_LIMIT}`,
      );
    if (!/\buse\b[^.]*?\b(when|whenever|before|after|if)\b/i.test(description))
      say('has a description that does not say when to use it; write "Use when ..."');
  }
  for (const field of fields.keys())
    if (!FIELDS.includes(field))
      say(`has the field ${field} in its header, which not every agent reads; take it out`);
  if (body === "") say("has no text after its header");
  const lines = text.split("\n").length - (text.endsWith("\n") ? 1 : 0);
  if (lines >= LINE_LIMIT)
    say(`is ${lines} lines; keep it under ${LINE_LIMIT} and move detail to a file in references`);
  return out;
}

/** The text's lines, numbered from 1. */
function numbered(text) {
  return text.split(/\r?\n/).map((text, i) => ({ text, line: i + 1 }));
}

function markdownOf({ folder, files }) {
  return [...files]
    .filter(([path]) => path.endsWith(".md"))
    .map(([path, text]) => ({ path, text, file: `${folder}/${path}` }));
}

/** Files a skill points to inside its own folder. */
export function checkPaths(skill) {
  const out = [];
  for (const { path, text, file } of markdownOf(skill)) {
    for (const { text: line, line: number } of numbered(text)) {
      const named = new Set();
      for (const m of line.matchAll(/\]\(([^)\s#]+)[^)]*\)/g))
        if (!/^[a-z]+:|^\//.test(m[1])) named.add(posix.join(posix.dirname(path), m[1]));
      // The standard's own folders are named from the skill's root.
      for (const m of line.matchAll(/`((?:\.\/)?(?:references|assets|scripts)\/[^`\s]*)`/g))
        if (!/[<*]/.test(m[1])) named.add(posix.normalize(m[1]));
      for (const target of named) {
        const there = [...skill.files.keys()].some(
          (each) => each === target || each.startsWith(target.replace(/\/?$/, "/")),
        );
        if (!there)
          out.push({ file, line: number, problem: `names ${target}, which is not in the skill` });
      }
    }
  }
  return out;
}

/**
 * The commands of `plumbwell`, read from its code as text: a Map of a command's name to its flags.
 * `sources` is a Map of a file's path from packages/plumbwell/src to its text. Anything this cannot
 * read is an error and not an empty table, or every skill would pass.
 */
export function commandTable(sources) {
  const registry = sources.get("commands/registry.ts") ?? "";
  const listed = registry.match(/COMMANDS[^=]*=\s*\[([\s\S]*?)\]/)?.[1].match(/\w+/g) ?? [];
  if (listed.length === 0) throw new Error("commands/registry.ts holds no list of commands");
  const from = new Map();
  for (const m of registry.matchAll(/import \{([^}]+)\} from "([^"]+)"/g))
    for (const one of m[1].split(",")) from.set(one.trim(), m[2]);
  const table = new Map();
  for (const one of listed) {
    const path = posix.join("commands", from.get(one) ?? "").replace(/\.js$/, ".ts");
    const block = sources
      .get(path)
      ?.match(new RegExp(`export const ${one}: Command = \\{([\\s\\S]*?)\\n\\};`))?.[1];
    const name = block?.match(/\bname: "([^"]+)"/)?.[1];
    const flags = block?.match(/\bflags: \[([^\]]*)\]/)?.[1];
    if (name === undefined || flags === undefined)
      throw new Error(`the command ${one} has no name or no flags that can be read in ${path}`);
    table.set(name, flags.match(/--[a-z-]+/g) ?? []);
  }
  return table;
}

/** Every `plumbwell` command a skill tells an agent to run, as code or in a fenced block. */
export function checkCommands(skill, table) {
  const out = [];
  for (const { text, file } of markdownOf(skill)) {
    let fenced = false;
    for (const { text: line, line: number } of numbered(text)) {
      if (/^\s*(```|~~~)/.test(line)) {
        fenced = !fenced;
        continue;
      }
      const code = fenced ? [line] : [...line.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
      for (const each of code) {
        const m = each.match(/^\s*(?:npx |npm exec (?:-- )?)?plumbwell ([^|&;]+)/);
        if (!m) continue;
        const words = m[1].trim().split(/\s+/);
        const name = [words.slice(0, 2).join(" "), words[0]].find((one) => table.has(one));
        if (name === undefined && !words[0].startsWith("-")) {
          out.push({
            file,
            line: number,
            problem: `tells the agent to run "plumbwell ${words[0]}", which is not a command`,
          });
          continue;
        }
        const known = [...FRAME_FLAGS, ...(table.get(name) ?? [])];
        for (const word of words.filter((one) => one.startsWith("--"))) {
          const flag = word.split("=")[0];
          if (!known.includes(flag))
            out.push({
              file,
              line: number,
              problem: `tells the agent to run "plumbwell ${name ?? ""}" with ${flag}, which it does not take`,
            });
        }
      }
    }
  }
  return out;
}

/** Names of skills in a text: a `plumb-` name as code, or a name beside the word "skill". */
export function skillsNamed(text) {
  const out = [];
  for (const { text: line, line: number } of numbered(text)) {
    const found = line.matchAll(
      /`(plumb-[a-z0-9-]+)`|\bskills? `([a-z0-9-]+)`|`([a-z0-9-]+)` skill\b/g,
    );
    for (const m of found) out.push({ name: m[1] ?? m[2] ?? m[3], line: number });
  }
  return out;
}

export function checkSkillNames(skill, known) {
  return markdownOf(skill).flatMap(({ text, file }) =>
    skillsNamed(text)
      .filter(({ name }) => !known.has(name))
      .map(({ name, line }) => ({
        file,
        line,
        problem: `names the skill ${name}, which does not exist`,
      })),
  );
}

/** The skills named in the routing table of the generated guide, each with its line. */
export function routedSkills(guide) {
  const lines = numbered(guide);
  const at = (mark) => lines.findIndex(({ text }) => text.includes(`plumbwell:requests:${mark}`));
  const [start, end] = [at("start"), at("end")];
  if (start === -1 || end === -1) return undefined;
  return lines
    .slice(start, end)
    .filter(({ text }) => text.startsWith("|"))
    .flatMap(({ text, line }) =>
      [...text.matchAll(/`([a-z0-9]+(?:-[a-z0-9]+)+)`/g)].map((m) => ({ name: m[1], line })),
    );
}

/**
 * The routing table and the skills agree. `planned` is what the guide may name before it is built:
 * the skill's name, and the open change that builds it.
 */
export function checkRouting({ file, guide, own, known, planned, openChanges }) {
  const routed = routedSkills(guide);
  if (routed === undefined) return [{ file, problem: "has no marked routing table" }];
  const out = own
    .filter((name) => !routed.some((one) => one.name === name))
    .map((name) => ({ file, problem: `has no row that sends an agent to the skill ${name}` }));
  const seen = new Set();
  for (const { name, line } of [...routed, ...skillsNamed(guide)]) {
    if (known.has(name) || planned.has(name) || seen.has(name)) continue;
    seen.add(name);
    out.push({ file, line, problem: `names the skill ${name}, which does not exist` });
  }
  const list = "scripts/skills/planned.json";
  for (const [name, change] of planned) {
    if (known.has(name))
      out.push({ file: list, problem: `lists ${name}, which exists now; take it out` });
    else if (!openChanges.has(change))
      out.push({
        file: list,
        problem: `says ${name} comes with the change ${change}, which is not open`,
      });
  }
  return out;
}

/** A copy equals its source, file for file. `copy` is the same shape as a skill, or undefined. */
export function checkCopy(source, folder, copy, how) {
  if (copy === undefined)
    return [{ file: folder, problem: `is missing: it is a copy of ${source.folder}; run ${how}` }];
  const names = new Set([...source.files.keys(), ...copy.files.keys()]);
  return [...names]
    .filter((name) => source.files.get(name) !== copy.files.get(name))
    .map((name) => ({
      file: `${folder}/${name}`,
      problem: source.files.has(name)
        ? `is not the same as ${source.folder}/${name}; change that one, then run ${how}`
        : `has no source in ${source.folder}; run ${how}`,
    }));
}

const escaped = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Words that belong to one agent. Returns { problems, allowed }: how many lines carry the marker. */
export function checkAgentWords(skill, { names, features }) {
  const problems = [];
  let allowed = 0;
  const words = [
    // A name as it is written; "cursor" on a screen is not one.
    ...names.map((word) => ({ word, pattern: new RegExp(`\\b${escaped(word)}\\b`) })),
    ...features.map((word) => ({
      word,
      pattern: new RegExp(`(?<![\\w-])${escaped(word)}${/\w$/.test(word) ? "(?!\\w)" : ""}`, "i"),
    })),
  ];
  for (const { text, file } of markdownOf(skill)) {
    for (const { text: line, line: number } of numbered(text)) {
      const found = words.filter(({ pattern }) => pattern.test(line)).map(({ word }) => word);
      if (found.length === 0) continue;
      if (EXCEPTION.test(line)) allowed += 1;
      else
        problems.push({
          file,
          line: number,
          problem: `says "${found[0]}", which belongs to one agent; name the outcome, or end the line with <!-- one-agent: why -->`,
        });
    }
  }
  return { problems, allowed };
}

/** Key-shaped text. The kind is said and never the value. */
export function checkKeys(skill) {
  const kinds = ["key", "signed token", "sign-in in an address"];
  return [...skill.files].flatMap(([path, text]) =>
    numbered(text).flatMap(({ text: line, line: number }) =>
      findLeaks(line)
        .filter((kind) => kinds.includes(kind))
        .map((kind) => ({
          file: `${skill.folder}/${path}`,
          line: number,
          problem: `holds what looks like a ${kind}; take it out`,
        })),
    ),
  );
}

const COMMON = new Set(
  "about after also anything asks before does done from have into just like only other person skill some something that their them then there they this what when whenever which with without your".split(
    " ",
  ),
);

/** The words of a description that could make an agent choose it. */
export function triggerWords(description) {
  return new Set(
    (description.toLowerCase().match(/[a-z]{4,}/g) ?? []).filter((word) => !COMMON.has(word)),
  );
}

/** What a person should judge. These never fail the check. */
export function warningsOf(skills) {
  const out = [];
  const read = skills.map((skill) => {
    const { fields, body } = parseSkill(skill.files.get("SKILL.md") ?? "");
    const description = fields.get("description") ?? "";
    const file = `${skill.folder}/SKILL.md`;
    if (description.length > DESCRIPTION_AIM)
      out.push({
        file,
        problem: `has a description of ${description.length} characters, which every session carries; aim for ${DESCRIPTION_AIM}`,
      });
    const tokens = Math.round(body.length / 4);
    if (tokens > BODY_TOKENS_AIM)
      out.push({ file, problem: `is about ${tokens} tokens long; aim for ${BODY_TOKENS_AIM}` });
    return { file, words: triggerWords(description) };
  });
  read.forEach((one, i) => {
    for (const other of read.slice(i + 1)) {
      const smaller = Math.min(one.words.size, other.words.size);
      const shared = [...one.words].filter((word) => other.words.has(word)).length;
      if (smaller >= 5 && shared / smaller > 0.5)
        out.push({
          file: one.file,
          problem: `shares most of its trigger words with ${other.file}; an agent may load the wrong one`,
        });
    }
  });
  return out;
}
