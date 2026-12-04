// The rules of the roadmap (docs/build/roadmap.json) as pure functions: what makes it valid, which
// wave each item falls in, and the build plan written from it. No file access here; build.mjs reads
// and writes, issues.mjs talks to GitHub.
//
// An item: { name, kind: "research" | "change" | "gate", track, title, summary, source,
//            requirements: string[], capabilities: string[], needs: string[], touches: string[],
//            issue?: number }

export const KINDS = ["research", "change", "gate"];
const NAME = /^[a-z][a-z0-9-]*$/;
const REQUIREMENT = /^FR-[A-Z]+-\d{3}$/;

/** Problems with the roadmap itself, one plain line each. */
export function checkRoadmap(roadmap) {
  const problems = [];
  const names = new Set();
  const owner = new Map();
  const capability = new Map();
  for (const item of roadmap.items) {
    const at = `roadmap item "${item.name}"`;
    if (!NAME.test(item.name ?? ""))
      problems.push(`${at}: the name must be lower-case words joined by hyphens`);
    if (names.has(item.name)) problems.push(`${at}: the name is used twice`);
    names.add(item.name);
    if (!KINDS.includes(item.kind)) problems.push(`${at}: kind must be one of ${KINDS.join(", ")}`);
    if (!(item.track in roadmap.tracks))
      problems.push(`${at}: track "${item.track}" is not in "tracks"`);
    for (const field of ["title", "summary", "source"]) {
      if (!item[field]) problems.push(`${at}: "${field}" is missing`);
    }
    for (const id of item.requirements) {
      if (!REQUIREMENT.test(id)) problems.push(`${at}: "${id}" is not a requirement ID`);
      if (owner.has(id)) problems.push(`${at}: ${id} is already built by "${owner.get(id)}"`);
      owner.set(id, item.name);
    }
    for (const name of item.capabilities) {
      if (capability.has(name)) {
        problems.push(
          `${at}: capability "${name}" is already created by "${capability.get(name)}"`,
        );
      }
      capability.set(name, item.name);
    }
    if (item.kind === "change" && item.capabilities.length === 0) {
      problems.push(`${at}: a change names at least one capability`);
    }
  }
  for (const item of roadmap.items) {
    for (const need of item.needs) {
      if (!names.has(need))
        problems.push(`roadmap item "${item.name}": needs "${need}", which is not in the roadmap`);
      if (need === item.name) problems.push(`roadmap item "${item.name}": needs itself`);
    }
  }
  if (problems.length === 0 && waves(roadmap.items) === undefined) {
    problems.push("the roadmap has a circle: some items need each other");
  }
  return problems;
}

/**
 * The wave of each item: 0 when it needs nothing, otherwise one more than the latest thing it needs.
 * Everything in one wave can be built at the same time. Returns undefined when there is a circle.
 */
export function waves(items) {
  const byName = new Map(items.map((item) => [item.name, item]));
  const wave = new Map();
  const visiting = new Set();
  const visit = (name) => {
    if (wave.has(name)) return wave.get(name);
    if (visiting.has(name)) return undefined;
    visiting.add(name);
    let depth = 0;
    for (const need of byName.get(name).needs) {
      const below = visit(need);
      if (below === undefined) return undefined;
      depth = Math.max(depth, below + 1);
    }
    visiting.delete(name);
    wave.set(name, depth);
    return depth;
  };
  for (const item of items) if (visit(item.name) === undefined) return undefined;
  return wave;
}

/** What each item unblocks: the items that name it under "needs". */
export function unblocks(items) {
  const out = new Map(items.map((item) => [item.name, []]));
  for (const item of items) for (const need of item.needs) out.get(need)?.push(item.name);
  return out;
}

/** The longest chain of needs ending at the last wave: the work that sets the length of the phase. */
export function longestChain(items) {
  const wave = waves(items);
  const byName = new Map(items.map((item) => [item.name, item]));
  let current = [...items].sort((a, b) => wave.get(b.name) - wave.get(a.name))[0];
  const chain = [];
  while (current) {
    chain.unshift(current.name);
    current = current.needs
      .map((name) => byName.get(name))
      .sort((a, b) => wave.get(b.name) - wave.get(a.name))[0];
  }
  return chain;
}

/** Problems between the roadmap and the change folders. `open` and `archived` are sets of folder names. */
export function checkFolders(roadmap, open, archived) {
  const problems = [];
  const names = new Set(roadmap.items.map((item) => item.name));
  for (const name of names) {
    if (!open.has(name) && !archived.has(name)) {
      problems.push(
        `openspec/changes/${name}: the roadmap lists this change but the folder does not exist`,
      );
    }
  }
  for (const name of open) {
    if (!names.has(name)) {
      problems.push(`openspec/changes/${name}: this change is not in docs/build/roadmap.json`);
    }
  }
  return problems;
}

const issueLink = (roadmap, item) =>
  item.issue
    ? `[#${item.issue}](https://github.com/${roadmap.repository}/issues/${item.issue})`
    : "";
const code = (names) => names.map((name) => `\`${name}\``).join(", ");

/** The build plan as Markdown. `archived` is the set of finished change names. */
export function renderPlan(roadmap, archived = new Set()) {
  const { items } = roadmap;
  const wave = waves(items);
  const frees = unblocks(items);
  const last = Math.max(...wave.values());
  const lines = [
    "# Build plan",
    "",
    "<!-- Generated from docs/build/roadmap.json by `pnpm roadmap:build`. Edit that file, not this one. -->",
    "",
    `${roadmap.phase}. Every row is an OpenSpec change in \`openspec/changes/\` and an issue on GitHub.`,
    "The product specification's section 14 says what the phase must reach; this file says in what order.",
    "",
    "## How to read it",
    "",
    "- **A wave** is everything that can be built at the same time: an item is in the first wave where all it needs is done. Wave 0 needs nothing.",
    "- **Needs** is a hard dependency: the item cannot start before those are finished and merged.",
    "- **Touches** is where the work lands. Two items in one wave that touch the same folder can still be built together, but their pull requests will meet; merge one before finishing the other.",
    "- **Research** items ship nothing. Each ends in a written answer under `docs/research/` and, where the owner must choose, a question for the owner.",
    "- An item is picked up by assigning its issue. It is finished when its change is archived and its issue closed.",
    "",
    "## Status",
    "",
    `${items.length} items: ${items.filter((i) => i.kind === "research").length} research, ${items.filter((i) => i.kind === "change").length} changes, ${items.filter((i) => i.kind === "gate").length} closing walk-through. ${archived.size} finished.`,
    "",
    `The longest chain, which sets how long the phase takes: ${longestChain(items)
      .map((n) => `\`${n}\``)
      .join(" → ")}.`,
    "",
  ];
  for (let n = 0; n <= last; n++) {
    const inWave = items.filter((item) => wave.get(item.name) === n);
    lines.push(`## Wave ${n}`, "");
    lines.push(
      "| Item | Issue | Track | What it does | Requirements | Needs | Unblocks | Touches |",
    );
    lines.push("|---|---|---|---|---|---|---|---|");
    for (const item of inWave) {
      const done = archived.has(item.name) ? " (done)" : "";
      const requirements =
        item.requirements.length > 0 ? item.requirements.join(", ") : item.source;
      lines.push(
        `| \`${item.name}\`${done} | ${issueLink(roadmap, item)} | ${item.track} | ${item.title} | ${requirements} | ${code(item.needs)} | ${code(frees.get(item.name))} | ${code(item.touches)} |`,
      );
    }
    lines.push("");
  }
  lines.push("## What needs what", "", "```mermaid", "flowchart LR");
  for (const [track, label] of Object.entries(roadmap.tracks)) {
    const inTrack = items.filter((item) => item.track === track);
    if (inTrack.length === 0) continue;
    lines.push(`  subgraph ${track}["${label.split(":")[0]}"]`);
    for (const item of inTrack) lines.push(`    ${item.name}`);
    lines.push("  end");
  }
  for (const item of items) for (const need of item.needs) lines.push(`  ${need} --> ${item.name}`);
  lines.push("```", "");
  lines.push("## Tracks", "");
  for (const [track, label] of Object.entries(roadmap.tracks))
    lines.push(`- **${track}**: ${label}.`);
  lines.push(
    "",
    "## After this phase",
    "",
    "Phase 2 and the library's order are in the product specification, section 14, and are not broken down yet.",
    "",
  );
  return lines.join("\n");
}

/** The body of an item's GitHub issue. */
export function renderIssue(roadmap, item) {
  const wave = waves(roadmap.items);
  const frees = unblocks(roadmap.items);
  const byName = new Map(roadmap.items.map((i) => [i.name, i]));
  const ref = (name) => {
    const other = byName.get(name);
    return other.issue ? `#${other.issue} \`${name}\`` : `\`${name}\``;
  };
  const list = (names) =>
    names.length > 0 ? names.map((name) => `- ${ref(name)}`) : ["- Nothing"];
  const folder = `openspec/changes/${item.name}`;
  const base = `https://github.com/${roadmap.repository}/tree/main/${folder}`;
  return [
    item.summary,
    "",
    `**Change:** [\`${folder}\`](${base}). Read its \`proposal.md\` and \`tasks.md\` before starting.`,
    `**Kind:** ${item.kind}. **Track:** ${item.track}. **Wave:** ${wave.get(item.name)}.`,
    `**Source:** ${item.source}.`,
    item.requirements.length > 0 ? `**Requirements:** ${item.requirements.join(", ")}.` : "",
    `**Touches:** ${code(item.touches)}.`,
    "",
    "### Needs (finish these first)",
    "",
    ...list(item.needs),
    "",
    "### Unblocks",
    "",
    ...list(frees.get(item.name)),
    "",
    "### Done when",
    "",
    item.kind === "change"
      ? "- Every task in the change is ticked, `pnpm check` passes, the owner has accepted the result and the change is archived."
      : "- Every task in the change is ticked, the findings are written where the change says, and the owner has the questions it raises.",
    "",
    "<!-- Written by scripts/roadmap/issues.mjs from docs/build/roadmap.json. Edit that file, then run `pnpm roadmap:issues`. -->",
    "",
  ]
    .filter((line, i, all) => !(line === "" && all[i - 1] === ""))
    .join("\n");
}
