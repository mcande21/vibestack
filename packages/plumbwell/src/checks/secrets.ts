// The `secrets` check. It looks for the known shapes of keys, for settings files Git keeps, and for
// a secret under a name the browser can read. It never prints what it found: only the part of the
// shape that says which kind of key it is. The shapes are few on purpose, so that a false alarm
// does not teach everyone to ignore the check; a new one is added with evidence.
import { isSecretName, MASK } from "../io.js";
import type { Check, CheckInput, Failure } from "./check.js";
import { isAsked, lineAt } from "./check.js";
import { isAppCode, withoutComments } from "./source.js";

interface Shape {
  kind: string;
  /** The first group is the part that may be shown. */
  pattern: RegExp;
}

export const SHAPES: readonly Shape[] = [
  { kind: "a Supabase secret key", pattern: /\b(sb_secret_)[\w-]{16,}/g },
  { kind: "a Supabase access token", pattern: /\b(sbp_)[A-Za-z0-9_]{20,}/g },
  {
    kind: "a signed token, such as an old Supabase key",
    pattern: /\b(eyJ)[\w-]{10,}\.eyJ[\w-]{10,}\.[\w-]{10,}/g,
  },
  { kind: "a Vercel token", pattern: /\b(vc[piark]_)[A-Za-z0-9]{20,}/g },
  { kind: "a GitHub token", pattern: /\b(gh[opsur]_|github_pat_)[A-Za-z0-9_]{20,}/g },
  { kind: "a Stripe key", pattern: /\b((?:sk|rk)_(?:live|test)_|whsec_)[A-Za-z0-9]{16,}/g },
  { kind: "a Resend key", pattern: /\b(re_)[A-Za-z0-9]{6,}_[A-Za-z0-9]{16,}/g },
  { kind: "a key for an AI service", pattern: /\b(sk-(?:ant-|proj-)?)[\w-]{32,}/g },
  { kind: "an Amazon access key", pattern: /\b(AKIA)[A-Z0-9]{16}\b/g },
  {
    kind: "a private key",
    pattern: /(-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----)\s*[A-Za-z0-9+/=]{16,}/g,
  },
  // The password's own part is what makes it a secret; a placeholder in brackets is not one.
  {
    kind: "a database address with its password",
    pattern: /\b(postgres(?:ql)?:\/\/)[^\s:@/"'`<[{$]+:[^\s@/"'`<[{$]+@/g,
  },
];

export function keysIn(text: string): { kind: string; shown: string; index: number }[] {
  return SHAPES.flatMap(({ kind, pattern }) =>
    [...text.matchAll(pattern)].map((m) => ({ kind, shown: `${m[1]}${MASK}`, index: m.index })),
  ).sort((a, b) => a.index - b.index);
}

/** A settings file that may hold values. The example lists names only. */
export function isSettingsFile(path: string): boolean {
  const name = path.split("/").at(-1) ?? "";
  return name !== ".env.example" && (name === ".env" || name.startsWith(".env."));
}

/** The settings named here that are secrets and would be sent to the browser. */
export function publicSecretsIn(text: string): { name: string; index: number }[] {
  return (
    [...text.matchAll(/\bNEXT_PUBLIC_[A-Z0-9_]+/g)]
      .map((m) => ({ name: m[0], index: m.index }))
      // A publishable key is made to be seen by the browser.
      .filter(({ name }) => isSecretName(name) && !name.endsWith("_PUBLISHABLE_KEY"))
  );
}

/** Where a setting is named to be used: the app's code, its configuration and the example file. */
function namesSettings(path: string): boolean {
  return (
    isAppCode(path) || /^[^/]+\.(ts|js|mjs|cjs|mts)$/.test(path) || path.endsWith(".env.example")
  );
}

export async function findSecrets(input: CheckInput): Promise<Failure[]> {
  const failures: Failure[] = [];
  const looked = input.staged ? input.changed : input.files;
  for (const path of looked) {
    if (!isAsked(input, path)) continue;
    if (isSettingsFile(path) && input.tracked.has(path)) {
      failures.push({
        rule: "secret-never-in-code",
        where: { path },
        what: `Git is keeping ${path}, and a settings file can hold secrets.`,
        fix: `Run: git rm --cached ${path} (the file itself stays on this machine), and keep the lines ".env*" and "!.env.example" in .gitignore. If it held a real key and was ever committed, tell the person that key must be replaced with a new one.`,
      });
      continue;
    }
    const text = await input.read(path);
    // A file with a zero byte is not text.
    if (text === undefined || text.includes("\0")) continue;
    for (const { kind, shown, index } of keysIn(text)) {
      failures.push({
        rule: "secret-never-in-code",
        where: { path, line: lineAt(text, index) },
        what: `This line holds what looks like ${kind} (${shown}).`,
        fix: "Remove the value, keep it where your environment keeps secrets, and read it from a setting by name. If it was ever committed or shown in a message, tell the person it must be replaced with a new one, and where. In a test, build a made-up value from parts at run time.",
      });
    }
    if (!namesSettings(path)) continue;
    const code = path.endsWith(".env.example") ? text : withoutComments(text);
    for (const { name, index } of publicSecretsIn(code)) {
      failures.push({
        rule: "secret-public-prefix",
        where: { path, line: lineAt(code, index) },
        what: `The setting ${name} is named as a secret, and every setting that starts NEXT_PUBLIC_ is sent to the browser.`,
        fix: `Rename it to ${name.slice("NEXT_PUBLIC_".length)}, here and in the hosting service's settings, and read it only in server-only code. If it ever held a real value, tell the person that value must be replaced with a new one.`,
      });
    }
  }
  return failures;
}

export const secrets: Check = {
  name: "secrets",
  rules: ["secret-never-in-code", "secret-public-prefix"],
  fast: true,
  bypassable: false,
  run: async (input) => ({ failures: await findSecrets(input) }),
};
