// Supabase's database advisors, asked through its own command. The one place that names that
// command (owner's ruling D27: Supabase plans to replace it with `supabase issues`). It always
// passes the remote flag: without it the tool looks for a local database, and Plumbwell has none.
import type { ProgramOutcome } from "../programs.js";
import type { CheckInput, Failure } from "./check.js";

export const ADVISORS_PROGRAM = "npx";
export const ADVISORS_ARGS = [
  // Never downloads the tool: the app's own pinned copy, or none.
  "--no-install",
  "supabase",
  "db",
  "advisors",
  "--remote",
  "--type",
  "security",
  "--fail-on",
  "warn",
  "--output-format",
  "json",
];
const TIME_LIMIT_MS = 60_000;

/** The rule each finding is about. Any other finding is about the advisors' own rule. */
const RULE_OF: Readonly<Record<string, string>> = {
  rls_disabled_in_public: "data-rls-on-every-table",
  rls_enabled_no_policy: "data-rls-on-every-table",
  policy_exists_rls_disabled: "data-rls-on-every-table",
  rls_policy_always_true: "data-policy-never-true",
  rls_references_user_metadata: "data-policy-never-true",
  security_definer_view: "data-views-and-functions",
  function_search_path_mutable: "data-views-and-functions",
};

/** Why the tool could not answer, by the code it gives, in words for a person. */
const WHY: Readonly<Record<string, string>> = {
  ProjectRefNotLinkedError: "this app is not connected to its Supabase project yet",
  DbAdvisorsNotLoggedInError:
    "nobody is signed in to Supabase here. Sign in, or keep an access token where your environment keeps secrets, under the name SUPABASE_ACCESS_TOKEN",
};

export interface AdvisorsAnswer {
  failures: Failure[];
  /** Why they were not asked, or gave no answer. Never left out when nothing is known. */
  not_run?: string;
}

const LEAD = "Supabase's advisors did not look at the real database, because";

export function decideAdvisors(outcome: ProgramOutcome): AdvisorsAnswer {
  if (outcome.timed_out === true) {
    return { failures: [], not_run: `${LEAD} they did not answer within a minute.` };
  }
  let document: Record<string, unknown> | undefined;
  try {
    document = JSON.parse(outcome.stdout) as Record<string, unknown>;
  } catch {
    document = undefined;
  }
  const code = (document?.error as { code?: unknown } | undefined)?.code;
  if (typeof code === "string") {
    return {
      failures: [],
      not_run: `${LEAD} ${WHY[code] ?? `the Supabase command stopped with "${code}"`}.`,
    };
  }
  const results = document?.results;
  if (!outcome.ran || !Array.isArray(results)) {
    return { failures: [], not_run: `${LEAD} the Supabase command is not installed in this app.` };
  }
  const failures = results
    .filter((found) => found?.level === "WARN" || found?.level === "ERROR")
    .map((found): Failure => {
      const { schema, name } = (found.metadata ?? {}) as { schema?: string; name?: string };
      const thing =
        name === undefined ? "" : `: ${schema === undefined ? "" : `${schema}.`}${name}`;
      return {
        rule: RULE_OF[String(found.name)] ?? "data-advisors-clean",
        where: { path: `the hosted database${thing}` },
        what: String(found.detail ?? found.title ?? found.name).replace(/\s+/g, " "),
        fix: `Fix it in a new migration, never by hand in the dashboard, and push it. Supabase explains the finding at ${String(found.remediation ?? "https://supabase.com/docs/guides/database/database-linter")}`,
      };
    });
  // The tool says it found something and lists nothing: that is not a pass.
  if (failures.length === 0 && outcome.code !== 0) {
    return { failures, not_run: `${LEAD} the Supabase command stopped without saying why.` };
  }
  return { failures };
}

export async function askAdvisors(input: CheckInput): Promise<AdvisorsAnswer> {
  return decideAdvisors(
    await input.runProgram(ADVISORS_PROGRAM, [...ADVISORS_ARGS], TIME_LIMIT_MS),
  );
}
