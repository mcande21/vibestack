// Checks that a fresh copy of the template is clean: it installs, type-checks, lints, passes its
// unit tests and builds with no file edited and no setting present.
// Usage: node scripts/template/check.mjs   (`pnpm template:check`; about a minute, and it needs the network)
// Prints one line naming the step that failed and exits 1. Not part of `pnpm check`: it is too slow.
import { spawnSync } from "node:child_process";
import { makeScratchApp } from "../harness/scratch-app.mjs";

// In order: the cheap steps first, so a mistake is named quickly.
const STEPS = [
  ["install", ["ci", "--no-audit", "--no-fund"]],
  ["typecheck", ["run", "typecheck"]],
  ["lint", ["run", "lint"]],
  ["test", ["run", "test"]],
  ["build", ["run", "build"]],
];

// Settings in this shell must not reach the copy: the claim is "with no setting present".
const SETTING = /^(NEXT_PUBLIC_|SUPABASE_)/;

const copy = makeScratchApp();
const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !SETTING.test(name)));
env.NEXT_TELEMETRY_DISABLED = "1";
env.CI = "1";

let failed = null;
try {
  for (const [name, args] of STEPS) {
    const started = Date.now();
    const run = spawnSync("npm", args, {
      cwd: copy.path,
      env,
      encoding: "utf8",
      shell: process.platform === "win32",
    });
    const seconds = ((Date.now() - started) / 1000).toFixed(1);
    if (run.status !== 0) {
      process.stderr.write(`${run.stdout ?? ""}${run.stderr ?? ""}\n`);
      failed = name;
      break;
    }
    console.log(`template: ${name} passed in ${seconds}s`);
  }
} finally {
  copy.remove();
}

if (failed !== null) {
  console.error(
    `template: a fresh copy of templates/default failed at "${failed}". Its output is above.`,
  );
  process.exit(1);
}
console.log("template: a fresh copy of templates/default is clean.");
