#!/usr/bin/env node
import { run } from "./cli.js";
import { realSystem } from "./system.js";

// The only file that touches `process`. Everything below it is handed an Io and a System.
process.exitCode = await run(
  process.argv.slice(2),
  {
    stdout: (text) => {
      process.stdout.write(`${text}\n`);
    },
    stderr: (text) => {
      process.stderr.write(`${text}\n`);
    },
    // A question needs someone to read it and someone to answer it.
    isTerminal: process.stdin.isTTY === true && process.stderr.isTTY === true,
    env: process.env,
  },
  realSystem(process),
);
