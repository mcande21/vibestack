// The command loop: the built commands run as an agent runs them, then each package packed,
// installed in an empty app and run by its installed name.
// Usage: node scripts/harness/test-commands.mjs   (`pnpm test:commands`; a few seconds, no network)
// Stops at the first step that fails, names it in one sentence and exits 1.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { runWithNoTerminal } from "./no-terminal.mjs";
import { resultProblems } from "./result-schema.mjs";
import { GIT_IDENTITY, makeScratchApp, ROOT } from "./scratch-app.mjs";

/** What each package must carry, and what its installed command must do beyond --version. */
const PACKAGES = [
  {
    name: "plumbwell",
    carries: ["dist/bin.js", "schema/result-v1.schema.json"],
    tries: [["--help", "--json"]],
  },
  {
    name: "create-plumbwell",
    carries: ["dist/bin.js", "template/_stored_package.json", "template/AGENTS.md"],
    tries: [["packed-app", "--no-install", "--json"]],
  },
];

/**
 * Runs one program and gives what it printed. Throws with its output when it fails.
 * @param {string} program @param {string[]} args @param {string} cwd
 */
function run(program, args, cwd) {
  const done = spawnSync(program, args, {
    cwd,
    encoding: "utf8",
    shell: process.platform === "win32",
  });
  if (done.error) throw new Error(`${program} could not be started: ${done.error.message}`);
  if (done.status !== 0) throw new Error(`${done.stdout}${done.stderr}`.trim());
  return done.stdout;
}

/** @param {(typeof PACKAGES)[number]} pack */
async function tryPacked({ name, carries, tries }) {
  const app = makeScratchApp({ empty: true });
  try {
    const folder = join(ROOT, "packages", name);
    const args = ["pack", "--json", "--pack-destination", app.path];
    const [packed] = JSON.parse(run("npm", args, folder));
    run(
      "npm",
      ["install", "--offline", "--no-audit", "--no-fund", `./${packed.filename}`],
      app.path,
    );

    const installed = join(app.path, "node_modules", name);
    const { version } = JSON.parse(readFileSync(join(folder, "package.json"), "utf8"));
    for (const path of carries) {
      if (!existsSync(join(installed, path)))
        throw new Error(`The package was packed without ${path}.`);
    }
    // The name npm installed, as an agent types it.
    const command = join(app.path, "node_modules", ".bin", name);
    const start = (/** @type {string[]} */ line) =>
      runWithNoTerminal(command, line, { input: "closed", cwd: app.path, env: GIT_IDENTITY });
    const told = await start(["--version"]);
    if (told.code !== 0 || told.stdout.trim() !== version) {
      throw new Error(`"${name} --version" exited ${told.code}.\n${told.stdout}${told.stderr}`);
    }
    for (const line of tries) {
      const outcome = await start(line);
      const shown = `"${name} ${line.join(" ")}"`;
      if (outcome.code !== 0) {
        throw new Error(`${shown} exited ${outcome.code}.\n${outcome.stdout}${outcome.stderr}`);
      }
      const problems = resultProblems(JSON.parse(outcome.stdout), outcome.code);
      if (problems.length > 0) throw new Error(`${shown} printed: ${problems.join("; ")}`);
    }
  } finally {
    app.remove();
  }
}

/** @type {Array<[string, () => unknown]>} */
const STEPS = [
  ["building the packages", () => run("pnpm", ["build"], ROOT)],
  [
    "the built commands with no terminal",
    () => {
      const done = spawnSync(
        "pnpm",
        ["exec", "vitest", "run", "--config", "vitest.commands.config.ts"],
        {
          cwd: ROOT,
          stdio: "inherit",
          shell: process.platform === "win32",
        },
      );
      if (done.status !== 0) throw new Error("Its output is above.");
    },
  ],
  ...PACKAGES.map(
    (pack) =>
      /** @type {[string, () => unknown]} */ ([
        `${pack.name}, packed and installed`,
        () => tryPacked(pack),
      ]),
  ),
];

for (const [name, step] of STEPS) {
  const started = Date.now();
  try {
    await step();
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    console.error(`commands: stopped at "${name}". What went wrong is above.`);
    process.exit(1);
  }
  console.log(`commands: ${name} passed in ${((Date.now() - started) / 1000).toFixed(1)}s`);
}
