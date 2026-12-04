import { parseArgs } from "node:util";
import { VERSION } from "./version.js";

const HELP = `create-plumbwell v${VERSION}

Usage:
  npx create-plumbwell [project-name] [options]

Options:
  -h, --help       Show this help
  -v, --version    Show the version
`;

export interface Output {
  log: (message: string) => void;
  error: (message: string) => void;
}

/** Runs the CLI and returns the process exit code. */
export async function run(argv: string[], out: Output = console): Promise<number> {
  let parsed: ReturnType<typeof parse>;
  try {
    parsed = parse(argv);
  } catch (err) {
    out.error(err instanceof Error ? err.message : String(err));
    out.error("Run with --help to see the available options.");
    return 1;
  }

  if (parsed.values.help) {
    out.log(HELP);
    return 0;
  }
  if (parsed.values.version) {
    out.log(VERSION);
    return 0;
  }

  out.error("create-plumbwell is not implemented yet. See docs/product-spec.md.");
  return 1;
}

function parse(argv: string[]) {
  return parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      help: { type: "boolean", short: "h" },
      version: { type: "boolean", short: "v" },
    },
  });
}
