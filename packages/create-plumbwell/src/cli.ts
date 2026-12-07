// The whole command as a function. It reads the arguments, makes the app, prints the result as
// words or as one JSON document, and returns the exit code. This module enforces the agent
// contract (product specification, section 5.2) for create-plumbwell, as packages/plumbwell's
// frame does for its subcommands.
import { parseArguments } from "./arguments.js";
import { hideSecretsIn, type Io } from "./contract/io.js";
import { checkResult, exitCodeOf, failed, ok } from "./contract/result.js";
import { help, unknownOption } from "./messages.js";
import type { ScaffoldResult } from "./outcome.js";
import { scaffold } from "./scaffold.js";
import type { System } from "./system.js";
import { VERSION } from "./version.js";

/** Runs create-plumbwell and returns the exit code of the process. */
export async function run(argv: string[], io: Io, system: System): Promise<number> {
  const safe = hideSecretsIn(io);
  const args = parseArguments(argv);
  const result = await resultOf(args, safe, system).finally(() => system.close());
  print(result, args.json, safe);
  return exitCodeOf(result);
}

async function resultOf(
  args: ReturnType<typeof parseArguments>,
  io: Io,
  system: System,
): Promise<ScaffoldResult> {
  if (args.unknownOption !== undefined) {
    return failed("unknown_option", unknownOption(args.unknownOption));
  }
  if (args.help) return ok({ say: help(VERSION), version: VERSION });
  if (args.version) return ok({ say: VERSION, version: VERSION });
  try {
    return checkResult(await scaffold(args, io, system));
  } catch {
    // An exception is a fault in create-plumbwell, not something the person did.
    return failed(
      "internal_error",
      "create-plumbwell stopped because of a fault in Plumbwell itself. Report what you ran and what it printed.",
    );
  }
}

/**
 * With --json the result is the one document on standard output. Without it the words are
 * printed: on standard output, or on standard error for a failure.
 */
function print(result: ScaffoldResult, json: boolean, io: Io): void {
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
