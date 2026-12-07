// What the person or the agent asked for, read from the arguments. Pure.
import { parseArgs } from "node:util";

export interface Arguments {
  /** The name as typed; several words are one name. Undefined when none was given. */
  name: string | undefined;
  json: boolean;
  here: boolean;
  install: boolean;
  help: boolean;
  version: boolean;
  /** The first option the command does not know, as it was written. */
  unknownOption: string | undefined;
}

const KNOWN = ["json", "here", "no-install", "help", "version"];

export function parseArguments(argv: string[]): Arguments {
  const { tokens } = parseArgs({
    args: argv,
    strict: false,
    allowPositionals: true,
    tokens: true,
    options: {
      json: { type: "boolean" },
      here: { type: "boolean" },
      "no-install": { type: "boolean" },
      help: { type: "boolean", short: "h" },
      version: { type: "boolean", short: "v" },
    },
  });
  const given = new Set<string>();
  const words: string[] = [];
  let unknownOption: string | undefined;
  for (const token of tokens) {
    if (token.kind === "positional") words.push(token.value);
    if (token.kind !== "option") continue;
    if (KNOWN.includes(token.name)) given.add(token.name);
    else unknownOption ??= token.rawName;
  }
  return {
    name: words.length === 0 ? undefined : words.join(" "),
    json: given.has("json"),
    here: given.has("here"),
    install: !given.has("no-install"),
    help: given.has("help"),
    version: given.has("version"),
    unknownOption,
  };
}

/** The same command as text, for a person or an agent to run again. */
export function commandLine(request: {
  folder: string | undefined;
  json: boolean;
  here: boolean;
  install: boolean;
}): string {
  const parts = ["npx", "create-plumbwell"];
  if (request.folder !== undefined) parts.push(request.folder);
  if (request.here) parts.push("--here");
  if (!request.install) parts.push("--no-install");
  if (request.json) parts.push("--json");
  return parts.join(" ");
}
