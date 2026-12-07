// The two state files of a Plumbwell app and what each may hold (product specification, 5.3).
// This module enforces three rules: a missing or broken file reads as empty and never stops
// a command; a key this version does not know is left alone when the file is written; and
// neither file is where a check's status comes from. `.plumbwell/project.json` is committed
// and holds identity that is not secret. `.plumbwell/local.json` is ignored by Git and holds
// one machine's cache, kept for showing and never for deciding.

export const PROJECT_STATE_PATH = ".plumbwell/project.json";
export const LOCAL_STATE_PATH = ".plumbwell/local.json";

export interface ProjectState {
  /** The version of the template the app was made from. */
  template_version?: string;
}

/** What doctor last found here. For showing only: no check reads it. */
export interface LastDoctor {
  at: string;
  status: string;
  checks: { id: string; status: string }[];
}

export interface LocalState {
  last_doctor?: LastDoctor;
}

/** The object a state file holds, or undefined when the text is missing or is not a JSON object. */
export function readObject(text: string | undefined): Record<string, unknown> | undefined {
  if (text === undefined) return undefined;
  try {
    const value: unknown = JSON.parse(text);
    if (typeof value !== "object" || value === null || Array.isArray(value)) return undefined;
    return value as Record<string, unknown>;
  } catch {
    return undefined;
  }
}

/** The known keys of project.json that have the right shape. Anything else is left out. */
export function parseProjectState(text: string | undefined): ProjectState {
  const raw = readObject(text) ?? {};
  const state: ProjectState = {};
  if (typeof raw.template_version === "string") state.template_version = raw.template_version;
  return state;
}

/** The known keys of local.json that have the right shape. Anything else is left out. */
export function parseLocalState(text: string | undefined): LocalState {
  const raw = readObject(text) ?? {};
  const state: LocalState = {};
  const last = raw.last_doctor;
  if (isLastDoctor(last)) state.last_doctor = last;
  return state;
}

/**
 * The new text of a state file: what it held, with the keys of `patch` replaced.
 * Keys this version does not know stay; a broken file is started again from empty.
 */
export function mergeStateText(text: string | undefined, patch: Record<string, unknown>): string {
  return `${JSON.stringify({ ...(readObject(text) ?? {}), ...patch }, null, 2)}\n`;
}

function isLastDoctor(value: unknown): value is LastDoctor {
  if (typeof value !== "object" || value === null) return false;
  const last = value as Record<string, unknown>;
  return (
    typeof last.at === "string" &&
    typeof last.status === "string" &&
    Array.isArray(last.checks) &&
    last.checks.every(
      (check: unknown) =>
        typeof check === "object" &&
        check !== null &&
        typeof (check as Record<string, unknown>).id === "string" &&
        typeof (check as Record<string, unknown>).status === "string",
    )
  );
}
