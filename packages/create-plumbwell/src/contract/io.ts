// A copy of packages/plumbwell/src/io.ts. Do not edit it here: change the original and run
// `pnpm --filter create-plumbwell contract:copy`. A test fails when the two differ.
// Where a command reads from and writes to, and the one function that hides secrets.
// This module enforces the rule that nothing printed shows a secret (docs/conventions.md,
// section 6): cli.ts wraps the Io once with hideSecretsIn, and every write goes through it.

/** Everything a command may read from or write to. Handed in; never reached for. */
export interface Io {
  /** Writes one line to standard output. With --json this is the one JSON document. */
  stdout: (text: string) => void;
  /** Writes one line to standard error: progress for people, and technical detail. */
  stderr: (text: string) => void;
  /** True when there is a terminal to ask a person in. When false, a command never asks. */
  isTerminal: boolean;
  /** The settings (environment variables) the command was started with. */
  env: Readonly<Record<string, string | undefined>>;
  /** The folder the command was started in. A stand-in may leave it out; it then means "here". */
  cwd?: string;
  /** Asks a person one question and gives their answer. Only there when there is a terminal to ask in. */
  ask?: (question: string) => Promise<string>;
}

export const SECRET_NAME_ENDINGS = ["_KEY", "_SECRET", "_TOKEN", "_PASSWORD"];
export const MASK = "[hidden]";
/** A shorter value is not searched for, so that it does not mask ordinary words. */
export const SHORTEST_SECRET = 8;

/** A setting is a secret when its name says so (docs/conventions.md, section 1). */
export function isSecretName(name: string): boolean {
  return SECRET_NAME_ENDINGS.some((ending) => name.endsWith(ending));
}

/** Replaces the value of every secret setting in `env` wherever it appears in `text`. */
export function hideSecrets(text: string, env: Io["env"]): string {
  const values = new Set<string>();
  for (const [name, value] of Object.entries(env)) {
    if (value === undefined || value.length < SHORTEST_SECRET || !isSecretName(name)) continue;
    values.add(value);
    // The same value as it is written inside a JSON document, where quotes are escaped.
    values.add(JSON.stringify(value).slice(1, -1));
  }
  // Longest first, so that a secret containing another is masked whole.
  const longestFirst = [...values].sort((a, b) => b.length - a.length);
  let hidden = text;
  for (const value of longestFirst) hidden = hidden.replaceAll(value, MASK);
  return hidden;
}

/** The same Io, with every write passed through hideSecrets. */
export function hideSecretsIn(io: Io): Io {
  return {
    ...io,
    stdout: (text) => io.stdout(hideSecrets(text, io.env)),
    stderr: (text) => io.stderr(hideSecrets(text, io.env)),
  };
}
