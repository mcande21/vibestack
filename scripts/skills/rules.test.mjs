import { describe, expect, it } from "vitest";
import { keyShaped } from "../harness/secrets.mjs";
import {
  checkAgentWords,
  checkCommands,
  checkCopy,
  checkFormat,
  checkKeys,
  checkPaths,
  checkRouting,
  checkSkillNames,
  commandTable,
  warningsOf,
} from "./rules.mjs";

const HEADER = "---\nname: plumb-a\ndescription: Shows a thing. Use when the person asks.\n---\n";

function skill(body = "Do it.\n", files = {}, header = HEADER) {
  return {
    folder: "skills/plumb-a",
    name: "plumb-a",
    files: new Map([["SKILL.md", header + body], ...Object.entries(files)]),
  };
}
const said = (problems) => problems.map(({ problem }) => problem);
const format = (header, body) => said(checkFormat(skill(body, {}, header), { prefix: "plumb-" }));

describe("the header and the length", () => {
  it("passes a skill in the published form", () => {
    expect(format(HEADER)).toEqual([]);
    const more = HEADER.replace("name:", 'license: MIT\nmetadata:\n  version: "1"\nname:');
    expect(format(more)).toEqual([]);
  });

  it("names both names when they differ, and holds the shape of a name", () => {
    expect(format(HEADER.replace("plumb-a", "plumb-b"))).toEqual([
      "has the name plumb-b and is in the folder plumb-a; make them the same",
    ]);
    expect(format(HEADER.replace("plumb-a", "Plumb--A"))).toHaveLength(3);
  });

  it.each([
    ["no header", "", "has no header"],
    ["no name", "---\ndescription: Use when asked.\n---\n", "has no name"],
    ["no description", "---\nname: plumb-a\n---\n", "has no description"],
    ["no word on when", HEADER.replace("Use when the person asks.", ""), "when to use it"],
    ["a long description", HEADER.replace("asks", "x".repeat(1024)), "the limit is 1024"],
    ["a value an agent cannot read", HEADER.replace("asks.", "asks: now"), "in quotes"],
    [
      "a field of one agent",
      HEADER.replace("name:", "allowed-tools: Read\nname:"),
      "allowed-tools",
    ],
    ["a line that is no field", HEADER.replace("name:", "- a\nname:"), 'not "key: value"'],
  ])("fails %s", (_what, header, problem) => {
    expect(format(header).join("\n")).toContain(problem);
  });

  it("fails a file of 500 lines, and a folder with no SKILL.md", () => {
    expect(format(HEADER, "a\n".repeat(495))).toEqual([]);
    expect(format(HEADER, "a\n".repeat(496))[0]).toContain("is 500 lines");
    expect(said(checkFormat({ folder: "skills/x", name: "x", files: new Map() }))).toEqual([
      "has no SKILL.md",
    ]);
  });
});

describe("what a skill names", () => {
  it("must be in the skill, when it is a file of its own", () => {
    const body = "See `references/a.md`, [b](references/b.md), `references/<id>.md`, `src/x.ts`.\n";
    expect(checkPaths(skill(body, { "references/a.md": "[up](../SKILL.md)" }))).toEqual([
      {
        file: "skills/plumb-a/SKILL.md",
        line: 5,
        problem: "names references/b.md, which is not in the skill",
      },
    ]);
  });

  const SOURCES = new Map([
    [
      "commands/registry.ts",
      'import { doctor } from "./doctor.js";\nimport { build, init } from "../design/commands.js";\nexport const COMMANDS: readonly Command[] = [\n  doctor,\n  build,\n];',
    ],
    [
      "commands/doctor.ts",
      'export const doctor: Command = {\n  name: "doctor",\n  flags: ["--quick"],\n};',
    ],
    [
      "design/commands.ts",
      'export const build: Command = {\n  name: "design build",\n  flags: ["--check"],\n};\nexport const init: Command = {\n  name: "design init",\n  flags: [],\n};',
    ],
  ]);

  it("must be a command and a flag the code has", () => {
    const table = commandTable(SOURCES);
    expect([...table]).toEqual([
      ["doctor", ["--quick"]],
      ["design build", ["--check"]],
    ]);
    const body =
      "`plumbwell doctor --json --quick`, `npx plumbwell design build --check`, `plumbwell`.\n```\nplumbwell doctor --slow\n```\nRun `plumbwell design init` or `plumbwell setup --yes`.\n";
    expect(said(checkCommands(skill(body), table))).toEqual([
      'tells the agent to run "plumbwell doctor" with --slow, which it does not take',
      'tells the agent to run "plumbwell design", which is not a command',
      'tells the agent to run "plumbwell setup", which is not a command',
    ]);
  });

  it("is never passed because the code could not be read", () => {
    expect(() => commandTable(new Map())).toThrow("no list of commands");
    const changed = new Map(SOURCES).set("commands/doctor.ts", "export const doctor = make();");
    expect(() => commandTable(changed)).toThrow("the command doctor");
  });

  it("must be a skill that exists", () => {
    const body = "Load `plumb-b`, the skill `tidy` and the `gone` skill. Not `plumbwell`.\n";
    expect(said(checkSkillNames(skill(body), new Set(["tidy"])))).toEqual([
      "names the skill plumb-b, which does not exist",
      "names the skill gone, which does not exist",
    ]);
  });
});

describe("the routing table", () => {
  const guide = (rows) =>
    `<!-- plumbwell:requests:start -->\n| Says | Do |\n${rows}\n<!-- plumbwell:requests:end -->\nThe skill \`plumb-ui\`.\n`;
  const route = (given) =>
    said(
      checkRouting({
        file: "AGENTS.md",
        guide: guide("| a | `plumb-a` |"),
        own: ["plumb-a"],
        known: new Set(["plumb-a"]),
        planned: new Map([["plumb-ui", "add-ui"]]),
        openChanges: new Set(["add-ui"]),
        ...given,
      }),
    );

  it("names every skill, and only skills that exist or are planned", () => {
    expect(route({})).toEqual([]);
    expect(route({ own: ["plumb-a", "plumb-b"] })).toEqual([
      "has no row that sends an agent to the skill plumb-b",
    ]);
    expect(route({ guide: guide("| a | `plumb-a`, `write-plans` |") })).toEqual([
      "names the skill write-plans, which does not exist",
    ]);
    expect(route({ guide: "# Guide" })).toEqual(["has no marked routing table"]);
  });

  it("does not let the list of planned skills go stale", () => {
    expect(route({ known: new Set(["plumb-a", "plumb-ui"]) })[0]).toContain("exists now");
    expect(route({ openChanges: new Set() })[0]).toContain("add-ui, which is not open");
  });
});

it("a copy equals its source, file for file", () => {
  const source = skill("One.\n", { "references/a.md": "a" });
  const copy = {
    ...source,
    files: new Map([
      ["SKILL.md", "Two."],
      ["old.md", ""],
    ]),
  };
  expect(checkCopy(source, "t", { ...source }, "x")).toEqual([]);
  expect(said(checkCopy(source, "t", undefined, "x"))[0]).toContain("is missing");
  expect(checkCopy(source, "t", copy, "x").map(({ file }) => file)).toEqual([
    "t/SKILL.md",
    "t/references/a.md",
    "t/old.md",
  ]);
});

describe("the house rules", () => {
  const words = { names: ["Cursor"], features: [".claude/", "slash command"] };

  it("fail a word that belongs to one agent, and count an allowed one", () => {
    const body =
      "Move the cursor.\nKeep it in .claude/settings.\nIn Cursor, press it. <!-- one-agent: the person must see it -->\nA Slash command.\n";
    const { problems, allowed } = checkAgentWords(skill(body), words);
    expect(problems.map(({ line }) => line)).toEqual([6, 8]);
    expect(allowed).toBe(1);
  });

  it("fail key-shaped text, and never print it", () => {
    const key = keyShaped();
    const problems = checkKeys(skill(`Use ${key}.\n`));
    expect(problems).toHaveLength(1);
    expect(JSON.stringify(problems)).not.toContain(key);
    expect(checkKeys(skill("Set `SUPABASE_ACCESS_TOKEN`.\n"))).toEqual([]);
  });
});

it("warns of a long description, a long body and two that sound the same", () => {
  const same = "Use when payments invoices refunds receipts checkout subscriptions";
  const make = (name, description, body = "a") => ({
    folder: name,
    name,
    files: new Map([["SKILL.md", `---\nname: ${name}\ndescription: ${description}\n---\n${body}`]]),
  });
  expect(
    warningsOf([make("a", same), make("b", "Use when emails bounce or newsletters fail to send")]),
  ).toEqual([]);
  expect(said(warningsOf([make("a", same), make("b", `${same} fail`)]))).toEqual([
    "shares most of its trigger words with b/SKILL.md; an agent may load the wrong one",
  ]);
  expect(said(warningsOf([make("a", "x".repeat(301), "y".repeat(20_100))]))).toHaveLength(2);
});
