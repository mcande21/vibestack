// The frame every plumbwell subcommand runs in. It finds the command, runs it, prints its
// result as text or as one JSON document, and returns the exit code. This module enforces
// the agent contract (product specification, section 5.2): a subcommand never prints its
// own result and never picks its own exit code.
import { parseArgs } from "node:util";
import { COMMANDS, type Command } from "./commands/registry.js";
import { hideSecretsIn, type Io } from "./io.js";
import { checkResult, exitCodeOf, failed, ok, type Result } from "./result.js";
import { VERSION } from "./version.js";

/** The flags the frame takes for itself, wherever they are written. The rest go to the command. */
const FRAME_FLAGS = ["json", "help", "debug"];

/** Runs plumbwell and returns the exit code of the process. */
export async function run(
  argv: string[],
  io: Io,
  commands: readonly Command[] = COMMANDS,
): Promise<number> {
  const safe = hideSecretsIn(io);
  const { flags, rest } = splitFrameFlags(argv);
  const result = await resultOf(flags, rest, safe, commands);
  print(result, flags.json, safe);
  return exitCodeOf(result);
}

interface FrameFlags {
  json: boolean;
  help: boolean;
  debug: boolean;
}

/** Takes the frame's own flags out of the arguments and leaves the others in their order. */
export function splitFrameFlags(argv: string[]): { flags: FrameFlags; rest: string[] } {
  const { tokens } = parseArgs({
    args: argv,
    strict: false,
    allowPositionals: true,
    tokens: true,
    options: {
      json: { type: "boolean" },
      help: { type: "boolean", short: "h" },
      debug: { type: "boolean" },
    },
  });
  const flags: FrameFlags = { json: false, help: false, debug: false };
  const taken = new Set<number>();
  for (const token of tokens) {
    if (token.kind !== "option" || !FRAME_FLAGS.includes(token.name)) continue;
    if (token.name === "json") flags.json = true;
    if (token.name === "help") flags.help = true;
    if (token.name === "debug") flags.debug = true;
    taken.add(token.index);
  }
  return { flags, rest: argv.filter((_, index) => !taken.has(index)) };
}

/** The command the arguments name, and the arguments left for it. The longest name wins. */
export function findCommand(
  rest: string[],
  commands: readonly Command[],
): { command: Command; args: string[] } | undefined {
  let found: { command: Command; args: string[] } | undefined;
  let longest = 0;
  for (const command of commands) {
    const words = command.name.split(" ");
    if (words.length > longest && words.every((word, index) => rest[index] === word)) {
      found = { command, args: rest.slice(words.length) };
      longest = words.length;
    }
  }
  return found;
}

async function resultOf(
  flags: FrameFlags,
  rest: string[],
  io: Io,
  commands: readonly Command[],
): Promise<Result> {
  const found = findCommand(rest, commands);
  if (found !== undefined) {
    if (flags.help) return helpForCommand(found.command);
    return runCommand(found.command, found.args, flags, io);
  }

  const first = rest[0];
  if (first === undefined || flags.help) return help(commands);
  if (first === "--version" || first === "-v") return ok({ say: VERSION, version: VERSION });
  if (first.startsWith("-")) {
    return failed(
      "unknown_option",
      `plumbwell does not know the option "${first}". Run "plumbwell --help" to see what it takes.`,
    );
  }
  return failed(
    "unknown_command",
    `plumbwell does not know the command "${first}". Run "plumbwell --help" to see the commands it has.`,
  );
}

async function runCommand(
  command: Command,
  args: string[],
  flags: FrameFlags,
  io: Io,
): Promise<Result> {
  try {
    return checkResult(await command.run(args, io));
  } catch (err) {
    // An exception here is a bug in the command. The person gets a plain sentence;
    // the detail goes to standard error, and only when it was asked for.
    if (flags.debug) io.stderr(err instanceof Error ? (err.stack ?? err.message) : String(err));
    return failed(
      "internal_error",
      `"plumbwell ${command.name}" stopped because of a fault in Plumbwell itself. Run it again with --debug and report what it prints.`,
    );
  }
}

function help(commands: readonly Command[]): Result {
  const width = Math.max(0, ...commands.map((command) => command.name.length));
  const list =
    commands.length === 0
      ? ["  (none yet)"]
      : commands.map((command) => `  ${command.name.padEnd(width)}  ${command.summary}`);
  const say = [
    `plumbwell v${VERSION}`,
    "",
    "Usage:",
    "  plumbwell <command> [options]",
    "",
    "Commands:",
    ...list,
    "",
    "Options:",
    "  --json           Print the result as one JSON document",
    "  --debug          Print technical detail when a command fails",
    "  -h, --help       Show this help",
    "  -v, --version    Show the version",
  ].join("\n");
  return ok({
    say,
    version: VERSION,
    commands: commands.map(({ name, summary }) => ({ name, summary })),
  });
}

function helpForCommand(command: Command): Result {
  return ok({
    say: `plumbwell ${command.name}: ${command.summary}`,
    command: command.name,
    summary: command.summary,
  });
}

/**
 * With --json the result is the one document on standard output. Without it the words are
 * printed: on standard output, or on standard error for a failure.
 */
function print(result: Result, json: boolean, io: Io): void {
  if (json) {
    io.stdout(JSON.stringify(result));
    return;
  }
  if (result.status === "ok") {
    io.stdout(result.say ?? "Done.");
    return;
  }
  if (result.status === "failed") {
    io.stderr(result.say);
    return;
  }
  const lines = [result.say];
  if (result.url !== undefined) lines.push(`Open: ${result.url}`);
  lines.push(`Then run: ${result.then}`);
  if (result.verify !== undefined) lines.push(`To check it worked: ${result.verify}`);
  io.stdout(lines.join("\n"));
}
