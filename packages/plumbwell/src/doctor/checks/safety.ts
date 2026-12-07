// The safety group: the two mistakes that leak a secret and can be seen without a full scan.
// Each check is a pure decision over values its `run` reads through the Context.
// Only the names of settings are read into a message; a value never is.
import { isSecretName } from "../../io.js";
import { type CheckResult, okCheck, type ProgramOutcome, todoAuto, warn } from "../check.js";
import type { Check } from "../registry.js";

/** File names Git is asked about. If the rule covers these, it covers the ones an app uses. */
export const ENV_FILE_PROBES = [".env", ".env.local", ".env.production"];
/** The one settings file that is meant to be committed: it lists names and holds no value. */
const ENV_EXAMPLE = ".env.example";
const PUBLIC_PREFIX = "NEXT_PUBLIC_";
/** A publishable key is made to be seen by the browser, so its name may end `_KEY`. The template's own check allows the same. */
export const PUBLIC_NAMES_ALLOWED = ["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"];

function lines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line !== "");
}

function isEnvExample(path: string): boolean {
  return path === ENV_EXAMPLE || path.endsWith(`/${ENV_EXAMPLE}`);
}

/**
 * `ignored` is the outcome of `git check-ignore` over the probes: it prints the ones Git
 * ignores, and exits 0 when it printed any, 1 when none. `tracked` is `git ls-files` over
 * settings files: a file Git already keeps is not ignored, whatever the rule says.
 */
export function decideEnvFilesIgnored(
  ignored: ProgramOutcome,
  tracked: ProgramOutcome,
): CheckResult {
  const known =
    ignored.ran && (ignored.code === 0 || ignored.code === 1) && tracked.ran && tracked.code === 0;
  if (!known) {
    return warn(
      "It is not known whether Git ignores the settings files, because this folder is not a Git repository yet. Make it one, then check again.",
      "git init",
    );
  }
  const kept = lines(tracked.stdout).filter((path) => !isEnvExample(path));
  if (kept.length > 0) {
    return todoAuto(
      `Git is keeping ${kept.join(" and ")}, and a settings file can hold secrets. Take it out of Git; the file itself stays on this machine.`,
      `git rm --cached ${kept.join(" ")}`,
    );
  }
  const covered = new Set(lines(ignored.stdout));
  const open = ENV_FILE_PROBES.filter((name) => !covered.has(name));
  if (open.length > 0) {
    return todoAuto(
      `Git would keep a file named ${open[0]}, and a settings file can hold secrets.`,
      'Add the lines ".env*" and "!.env.example" to .gitignore',
    );
  }
  return okCheck("Git ignores the settings files.");
}

/** The names of the settings a settings file sets, whatever their values. */
export function settingNames(text: string): string[] {
  const names: string[] = [];
  for (const line of lines(text)) {
    const match = /^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=/.exec(line);
    if (match?.[1] !== undefined) names.push(match[1]);
  }
  return names;
}

/** `named` maps where settings are named (a file, or "this session") to the names found there. */
export function decideNoSecretUnderPublicName(
  named: Readonly<Record<string, readonly string[]>>,
): CheckResult {
  const found: { name: string; where: string }[] = [];
  for (const [where, names] of Object.entries(named)) {
    for (const name of names) {
      const exposed = name.startsWith(PUBLIC_PREFIX) && isSecretName(name);
      if (exposed && !PUBLIC_NAMES_ALLOWED.includes(name) && !found.some((f) => f.name === name)) {
        found.push({ name, where });
      }
    }
  }
  const first = found[0];
  if (first === undefined) return okCheck("No secret is under a name the browser can read.");
  const others = found.length > 1 ? ` (and ${found.length - 1} more)` : "";
  return todoAuto(
    `The setting ${first.name}${others} in ${first.where} is named as a secret, and every setting that starts ${PUBLIC_PREFIX} is sent to the browser.`,
    `Rename ${first.name} without the ${PUBLIC_PREFIX} prefix and read it only in server code`,
  );
}

export const envFilesIgnored: Check = {
  id: "env_files_ignored",
  group: "safety",
  label: "Git ignores the settings files",
  needs: ["git_installed", "plumbwell_project"],
  network: false,
  run: async (context) =>
    decideEnvFilesIgnored(
      await context.runProgram("git", ["check-ignore", ...ENV_FILE_PROBES]),
      // Without pathspec magic "*" also crosses folders, so the second pattern finds nested files.
      await context.runProgram("git", ["ls-files", "--", ".env*", "*/.env*"]),
    ),
};

export const noSecretUnderPublicName: Check = {
  id: "no_secret_under_public_name",
  group: "safety",
  label: "No secret is under a public name",
  needs: ["plumbwell_project"],
  network: false,
  run: async (context) => {
    const named: Record<string, string[]> = {};
    for (const name of (await context.listNames()).filter((n) => n.startsWith(".env")).sort()) {
      const text = await context.readText(name);
      if (text !== undefined) named[name] = settingNames(text);
    }
    named["this session's settings"] = Object.keys(context.env);
    return decideNoSecretUnderPublicName(named);
  },
};
