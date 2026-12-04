// Checks that a fresh copy of the template is clean: it installs, type-checks, lints, passes its
// unit tests and builds with no file edited and no setting present.
// Usage: node scripts/template/check.mjs   (`pnpm template:check`; about a minute, and it needs the network)
// Prints one line naming the step that failed and exits 1. Not part of `pnpm check`: it is too slow.
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const template = join(root, "templates/default");

// In order: the cheap steps first, so a mistake is named quickly.
const STEPS = [
  ["install", ["ci", "--no-audit", "--no-fund"]],
  ["typecheck", ["run", "typecheck"]],
  ["lint", ["run", "lint"]],
  ["test", ["run", "test"]],
  ["build", ["run", "build"]],
];

// Left behind by running the template in place. A fresh copy has none of them.
const NOT_COPIED = new Set(["node_modules", ".next", "next-env.d.ts", "tsconfig.tsbuildinfo"]);
// Settings in this shell must not reach the copy: the claim is "with no setting present".
const SETTING = /^(NEXT_PUBLIC_|SUPABASE_)/;

const copy = mkdtempSync(join(tmpdir(), "plumbwell-template-"));
const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !SETTING.test(name)));
env.NEXT_TELEMETRY_DISABLED = "1";
env.CI = "1";

let failed = null;
try {
  cpSync(template, copy, {
    recursive: true,
    filter: (source) => !NOT_COPIED.has(basename(source)),
  });
  for (const [name, args] of STEPS) {
    const started = Date.now();
    const run = spawnSync("npm", args, {
      cwd: copy,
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
  rmSync(copy, { recursive: true, force: true });
}

if (failed !== null) {
  console.error(
    `template: a fresh copy of templates/default failed at "${failed}". Its output is above.`,
  );
  process.exit(1);
}
console.log("template: a fresh copy of templates/default is clean.");
