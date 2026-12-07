#!/usr/bin/env node
import { run } from "./cli.js";

// The only file that touches `process`. Everything below it is handed an Io.
process.exitCode = await run(process.argv.slice(2), {
  stdout: (text) => {
    process.stdout.write(`${text}\n`);
  },
  stderr: (text) => {
    process.stderr.write(`${text}\n`);
  },
  isTerminal: process.stdin.isTTY === true && process.stdout.isTTY === true,
  env: process.env,
  cwd: process.cwd(),
});
