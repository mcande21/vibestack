// Reads DESIGN.md (Google's DESIGN.md format) into the tokens the theme is built from.
// This module enforces the rule that a value from a file is checked once, where it enters:
// every token the theme uses is checked for shape here, and each fault names its line.
// Pure: text in, tokens or problems out.
//
// The tokens are YAML. Plumbwell carries no YAML library, so it reads the plain part of YAML
// that a design file needs: `name: value` lines, nested by spaces, with comments and quoted
// text. Anything else (a list written in brackets, text over several lines) is reported with
// its line, never guessed at.
import { normaliseHex } from "./colour.js";

/** The colours a design file must give. The name is the token's name under `colors`. */
export const COLOUR_NAMES = [
  "background",
  "on-background",
  "surface",
  "on-surface",
  "primary",
  "on-primary",
  "secondary",
  "on-secondary",
  "muted",
  "on-muted",
  "accent",
  "on-accent",
  "destructive",
  "border",
  "ring",
] as const;

export type ColourName = (typeof COLOUR_NAMES)[number];
export type Colours = Record<ColourName, string>;

/** Everything the theme is built from. Every value has been checked and is safe to write as CSS. */
export interface DesignTokens {
  name: string;
  /** The light theme, each colour as `#rrggbb`. */
  colours: Colours;
  /** Dark colours the file states itself, under `colors.dark`. The rest are worked out. */
  darkColours: Partial<Colours>;
  type: {
    heading: { family: string; weight: number; tracking: string };
    body: { family: string; size: string; leading: string };
    mono: { family: string };
  };
  /** The corner radius, as CSS. */
  radius: string;
  /** One step of the spacing scale, as CSS. */
  spacingUnit: string;
}

/** One fault in the file: where it is, which token, and what is wrong in plain words. */
export interface Problem {
  line: number;
  token?: string;
  say: string;
}

export type Parsed = { ok: true; tokens: DesignTokens } | { ok: false; problems: Problem[] };

/** Values used for a typography field the file leaves out. */
export const TYPE_DEFAULTS = {
  headingWeight: 600,
  headingTracking: "0em",
  bodySize: "16px",
  bodyLeading: "1.5",
} as const;

interface Node {
  line: number;
  value?: string;
  children?: Map<string, Node>;
}

interface Block {
  /** The line of the file the block's first line is on. */
  firstLine: number;
  lines: string[];
}

/** Reads the file's text. */
export function parseDesignFile(text: string): Parsed {
  const problems: Problem[] = [];
  const root = new Map<string, Node>();
  for (const block of yamlBlocks(text)) {
    for (const [key, node] of readBlock(block, problems)) {
      if (root.has(key)) {
        problems.push({
          line: node.line,
          token: key,
          say: `"${key}" is written twice; keep one`,
        });
      } else {
        root.set(key, node);
      }
    }
  }
  if (root.size === 0 && problems.length === 0) {
    problems.push({
      line: 1,
      say: 'the file has no tokens; it must start with a line of "---", the tokens, and another line of "---"',
    });
  }
  if (problems.length > 0) return { ok: false, problems: inOrder(problems) };

  const read = new Reader(root, problems);
  const tokens: DesignTokens = {
    name: read.text("name") ?? "",
    colours: Object.fromEntries(
      COLOUR_NAMES.map((name) => [name, read.colour(`colors.${name}`) ?? ""]),
    ) as Colours,
    darkColours: read.darkColours(),
    type: {
      heading: {
        family: read.family("typography.heading.fontFamily") ?? "",
        weight: read.weight("typography.heading.fontWeight") ?? TYPE_DEFAULTS.headingWeight,
        tracking: read.length("typography.heading.letterSpacing", false) ?? TYPE_DEFAULTS.headingTracking,
      },
      body: {
        family: read.family("typography.body.fontFamily") ?? "",
        size: read.length("typography.body.fontSize", false) ?? rem(TYPE_DEFAULTS.bodySize),
        leading: read.length("typography.body.lineHeight", false, true) ?? TYPE_DEFAULTS.bodyLeading,
      },
      mono: { family: read.family("typography.mono.fontFamily") ?? "" },
    },
    radius: read.length("rounded.lg", true) ?? "",
    spacingUnit: read.length("spacing.unit", true, false, true) ?? "",
  };
  if (problems.length > 0) return { ok: false, problems: inOrder(problems) };
  return { ok: true, tokens };
}

function inOrder(problems: Problem[]): Problem[] {
  return [...problems].sort((a, b) => a.line - b.line);
}

/** The front matter, and every fenced `yaml` block after it: the format allows both. */
function yamlBlocks(text: string): Block[] {
  const lines = text.split(/\r?\n/);
  const blocks: Block[] = [];
  let index = 0;
  if (lines[0]?.trimEnd() === "---") {
    const end = lines.findIndex((line, at) => at > 0 && line.trimEnd() === "---");
    const last = end === -1 ? lines.length : end;
    blocks.push({ firstLine: 2, lines: lines.slice(1, last) });
    index = last + 1;
  }
  while (index < lines.length) {
    if (/^```ya?ml\s*$/.test(lines[index] ?? "")) {
      const start = index + 1;
      let end = start;
      while (end < lines.length && !/^```\s*$/.test(lines[end] ?? "")) end += 1;
      blocks.push({ firstLine: start + 1, lines: lines.slice(start, end) });
      index = end + 1;
    } else {
      index += 1;
    }
  }
  return blocks;
}

const LINE = /^( *)((?:"[^"]*"|'[^']*'|[^\s:#"'][^:#]*?)) *:(?: +(.*))?$/;

function readBlock(block: Block, problems: Problem[]): Map<string, Node> {
  const root = new Map<string, Node>();
  // The open groups, outermost first, each with the indent of its own line.
  const open: { indent: number; path: string; node: Node }[] = [];
  block.lines.forEach((raw, offset) => {
    const line = block.firstLine + offset;
    if (raw.trim() === "" || raw.trim().startsWith("#")) return;
    if (raw.includes("\t")) {
      problems.push({ line, say: "this line is indented with a tab; use spaces" });
      return;
    }
    const match = LINE.exec(raw.trimEnd());
    if (match === null) {
      problems.push({
        line,
        say: "plumbwell cannot read this line; write each token on its own line as `name: value`",
      });
      return;
    }
    const indent = (match[1] ?? "").length;
    const key = unquote(match[2] ?? "");
    while (open.length > 0 && indent <= (open[open.length - 1]?.indent ?? 0)) open.pop();
    const parent = open[open.length - 1];
    const path = parent === undefined ? key : `${parent.path}.${key}`;
    const node: Node = { line };
    const value = readValue(match[3] ?? "");
    if (value === undefined) {
      problems.push({
        line,
        token: path,
        say: `the value of "${path}" is written in a way plumbwell cannot read; write it on one line, in double quotes if it has punctuation`,
      });
      return;
    }
    if (value !== "") node.value = value;
    const siblings = parent === undefined ? root : (parent.node.children ??= new Map());
    if (parent?.node.value !== undefined) {
      problems.push({ line, token: path, say: `"${parent.path}" has a value and tokens under it; keep one` });
      return;
    }
    if (siblings.has(key)) {
      problems.push({ line, token: path, say: `"${path}" is written twice; keep one` });
      return;
    }
    siblings.set(key, node);
    if (node.value === undefined) open.push({ indent, path, node });
  });
  reportEmpty(root, "", problems);
  return root;
}

function reportEmpty(nodes: Map<string, Node>, prefix: string, problems: Problem[]): void {
  for (const [key, node] of nodes) {
    const path = prefix === "" ? key : `${prefix}.${key}`;
    if (node.children !== undefined) reportEmpty(node.children, path, problems);
    else if (node.value === undefined) {
      problems.push({ line: node.line, token: path, say: `the token "${path}" has no value` });
    }
  }
}

function unquote(text: string): string {
  const first = text[0];
  if ((first === '"' || first === "'") && text.endsWith(first)) return text.slice(1, -1);
  return text.trim();
}

/** The value after the colon: "" when there is none, nothing when it cannot be read. */
function readValue(rest: string): string | undefined {
  const text = rest.trim();
  // YAML reads an unquoted # as the start of a comment, so a bare colour would be lost.
  if (/^#[0-9a-f]{3,8}\b/i.test(text)) return undefined;
  if (text === "" || text.startsWith("#")) return "";
  if (text.startsWith('"')) {
    const match = /^("(?:[^"\\]|\\.)*")\s*(?:#.*)?$/.exec(text);
    if (match === null) return undefined;
    try {
      const value: unknown = JSON.parse(match[1] ?? "");
      return typeof value === "string" ? value : undefined;
    } catch {
      return undefined;
    }
  }
  if (text.startsWith("'")) {
    const match = /^'((?:[^']|'')*)'\s*(?:#.*)?$/.exec(text);
    return match === null ? undefined : (match[1] ?? "").replaceAll("''", "'");
  }
  // A list, a group in brackets, text over several lines, or YAML's own marks.
  if (/^[[{|>&*!%@`]/.test(text) || text.startsWith("- ") || text === "-") return undefined;
  return text.replace(/\s+#.*$/, "").trim();
}

const REFERENCE = /^\{([^{}]+)\}$/;
const FAMILY = /^[A-Za-z0-9][A-Za-z0-9 -]*$/;
const LENGTH = /^(-?(?:\d+\.?\d*|\.\d+))(px|rem|em)$/;
const NUMBER = /^(?:\d+\.?\d*|\.\d+)$/;

/** Writes a length for the stylesheet. Pixels become rem, so the theme follows the reader's text size. */
function rem(length: string): string {
  const match = LENGTH.exec(length);
  if (match === null || match[2] !== "px") return length;
  return `${Number((Number(match[1]) / 16).toFixed(5))}rem`;
}

class Reader {
  constructor(
    private readonly root: Map<string, Node>,
    private readonly problems: Problem[],
  ) {}

  private find(path: string): Node | undefined {
    let nodes: Map<string, Node> | undefined = this.root;
    let node: Node | undefined;
    for (const key of path.split(".")) {
      node = nodes?.get(key);
      if (node === undefined) return undefined;
      nodes = node.children;
    }
    return node;
  }

  /** The token's value and line, following `{path.to.token}` references. */
  private value(path: string, required: boolean): { text: string; line: number } | undefined {
    const first = this.find(path);
    if (first === undefined) {
      if (required) {
        const section = this.find(path.split(".")[0] ?? "");
        this.problems.push({
          line: section?.line ?? 1,
          token: path,
          say: `the token "${path}" is missing`,
        });
      }
      return undefined;
    }
    let node: Node = first;
    for (let hops = 0; hops < 8; hops += 1) {
      if (node.value === undefined) {
        this.problems.push({ line: first.line, token: path, say: `"${path}" must be one value` });
        return undefined;
      }
      const reference = REFERENCE.exec(node.value);
      if (reference === null) return { text: node.value, line: first.line };
      const target = this.find(reference[1] ?? "");
      if (target === undefined) break;
      node = target;
    }
    this.problems.push({
      line: first.line,
      token: path,
      say: `"${path}" refers to a token that is not in the file`,
    });
    return undefined;
  }

  text(path: string): string | undefined {
    const found = this.value(path, true);
    if (found === undefined) return undefined;
    return found.text.replace(/\s+/g, " ").trim();
  }

  colour(path: string, required = true): string | undefined {
    const found = this.value(path, required);
    if (found === undefined) return undefined;
    const hex = normaliseHex(found.text);
    if (hex === undefined) {
      this.problems.push({
        line: found.line,
        token: path,
        say: `"${path}" is "${found.text}", which plumbwell cannot use; write the colour as # and six letters or digits, such as "#2563eb"`,
      });
    }
    return hex;
  }

  darkColours(): Partial<Colours> {
    const dark: Partial<Colours> = {};
    const group = this.find("colors.dark");
    if (group === undefined) return dark;
    for (const key of group.children?.keys() ?? []) {
      if (!(COLOUR_NAMES as readonly string[]).includes(key)) {
        this.problems.push({
          line: group.children?.get(key)?.line ?? group.line,
          token: `colors.dark.${key}`,
          say: `"colors.dark.${key}" is not one of the theme's colours; the names under "dark" are the same as the names above it`,
        });
        continue;
      }
      const hex = this.colour(`colors.dark.${key}`, false);
      if (hex !== undefined) dark[key as ColourName] = hex;
    }
    return dark;
  }

  family(path: string): string | undefined {
    const found = this.value(path, true);
    if (found === undefined) return undefined;
    if (!FAMILY.test(found.text)) {
      this.problems.push({
        line: found.line,
        token: path,
        say: `"${path}" must be the name of one font, in letters, digits and spaces, such as "Geist"`,
      });
      return undefined;
    }
    return found.text.replace(/\s+/g, " ");
  }

  weight(path: string): number | undefined {
    const found = this.value(path, false);
    if (found === undefined) return undefined;
    const weight = Number(found.text);
    if (!/^\d+$/.test(found.text) || weight < 1 || weight > 1000) {
      this.problems.push({
        line: found.line,
        token: path,
        say: `"${path}" must be a font weight from 1 to 1000, such as 600`,
      });
      return undefined;
    }
    return weight;
  }

  /** A length as CSS. `plainNumber` allows a number with no unit; `numberIsPixels` reads it as pixels. */
  length(path: string, required: boolean, plainNumber = false, numberIsPixels = false): string | undefined {
    const found = this.value(path, required);
    if (found === undefined) return undefined;
    if (LENGTH.test(found.text)) return rem(found.text);
    if (NUMBER.test(found.text)) {
      if (numberIsPixels) return rem(`${found.text}px`);
      if (plainNumber) return found.text;
    }
    this.problems.push({
      line: found.line,
      token: path,
      say: `"${path}" must be a size such as "10px" or "0.5rem"`,
    });
    return undefined;
  }
}

/** One sentence for a person about the first fault, with the count of the others. */
export function describeProblems(file: string, problems: Problem[]): string {
  const first = problems[0];
  if (first === undefined) return `${file} cannot be read.`;
  const more =
    problems.length > 1
      ? ` (${problems.length - 1} more ${problems.length === 2 ? "fault" : "faults"} after this one)`
      : "";
  return `${file}, line ${first.line}: ${first.say}${more}. Correct it and run "plumbwell design build" again.`;
}
