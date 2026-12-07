#!/usr/bin/env node
import { createInterface } from "node:readline/promises";
import { run } from "./cli.js";

const isTerminal = process.stdin.isTTY === true && process.stdout.isTTY === true;

/** Asks on standard error, so that standard output stays the command's result. */
async function ask(question: string): Promise<string> {
  const lines = createInterface({ input: process.stdin, output: process.stderr });
  try {
    return await lines.question(`${question}\n> `);
  } finally {
    lines.close();
  }
}

// The only file that touches `process`. Everything below it is handed an Io.
process.exitCode = await run(process.argv.slice(2), {
  stdout: (text) => {
    process.stdout.write(`${text}\n`);
  },
  stderr: (text) => {
    process.stderr.write(`${text}\n`);
  },
  isTerminal,
  env: process.env,
  cwd: process.cwd(),
  ...(isTerminal ? { ask } : {}),
});
