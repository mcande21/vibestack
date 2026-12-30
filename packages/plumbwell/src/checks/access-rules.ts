// The `access-rules` check. First the migration files: every table is locked, granted on purpose
// and has a policy that names who may see what. Then, where the hosted project can be reached,
// Supabase's own advisors look at the real database (`advisors.ts`).
import { askAdvisors } from "./advisors.js";
import type { Check, CheckInput, CheckOutcome, Failure } from "./check.js";
import { type Schema, schemaOf, statementsOf } from "./sql.js";

export const MIGRATIONS = "supabase/migrations/";
/** The schemas the project's web address serves. A table elsewhere needs no grant to be closed. */
const EXPOSED = "public.";

/** A pushed migration is never edited, so every fix says where it goes. */
const HERE = "in this file, or in a new migration if this one has already been pushed";
const TRUE = "\\(\\s*true\\s*\\)";

export function faultsIn(schema: Schema): Failure[] {
  const failures: Failure[] = [];
  for (const place of schema.hidden) {
    failures.push({
      rule: "data-rls-on-every-table",
      where: place,
      what: "A table, a policy or a grant is changed inside a do block, where its lock cannot be checked.",
      fix: "Write it as plain statements outside the block.",
    });
  }
  for (const table of schema.tables) {
    const where = { path: table.path, line: table.line };
    if (!table.rls) {
      failures.push({
        rule: "data-rls-on-every-table",
        where,
        what: `The table "${table.name}" does not have Row Level Security on.`,
        fix: `Add "alter table ${table.name} enable row level security;" and one policy for each operation, ${HERE}.`,
      });
    } else if (table.policies.size === 0) {
      failures.push({
        rule: "data-rls-on-every-table",
        where,
        what: `The table "${table.name}" has Row Level Security on and no policy, so nobody can use it.`,
        fix: `Add one policy for each operation the app needs, each saying who may do it, ${HERE}. If no person should ever reach this table, add a policy for the signed-in role with "using (false)", which says so.`,
      });
    }
    if (table.name.startsWith(EXPOSED) && !(table.closed && table.granted)) {
      failures.push({
        rule: "data-grants-explicit",
        where,
        what: table.closed
          ? `The table "${table.name}" is not granted to anyone, so whether the app can reach it depends on the project's defaults.`
          : `The migration does not take the table "${table.name}" back from the signed-out role, which can be given every right on a new table.`,
        fix: `Add "revoke all on table ${table.name} from anon, authenticated;" and then "grant <the operations the app uses> on table ${table.name} to authenticated;", ${HERE}. Grant to anon only what people who are not signed in are meant to read.`,
      });
    }
    for (const policy of table.policies.values()) {
      const at = { path: policy.path, line: policy.line };
      if (/user_metadata|raw_user_meta_data/i.test(policy.text)) {
        failures.push({
          rule: "data-policy-never-true",
          where: at,
          what: `The policy "${policy.name}" trusts user_metadata, which the person it describes can edit.`,
          fix: `Keep that fact in a table or in app_metadata and read it from there, ${HERE}.`,
        });
      }
      const open = new RegExp(`\\b(?:using|with check)\\s*${TRUE}`, "i").test(policy.text);
      const reads = policy.operation === "select";
      if (open && !(reads && policy.explained)) {
        failures.push({
          rule: "data-policy-never-true",
          where: at,
          what: `The policy "${policy.name}" lets everyone it names ${reads ? "read" : "change"} every row of "${table.name}".`,
          fix: reads
            ? `Say who may read a row, such as "(select auth.uid()) = owner_id". If everyone really may read all of it, say so in a comment on the line above the policy.`
            : `Say who may change a row, such as "(select auth.uid()) = owner_id", ${HERE}.`,
        });
      }
    }
  }
  for (const view of schema.views) {
    if (view.invoker) continue;
    failures.push({
      rule: "data-views-and-functions",
      where: { path: view.path, line: view.line },
      what: `The view "${view.name}" runs with its creator's rights, so it shows rows Row Level Security would hide.`,
      fix: `Add "with (security_invoker = true)" after the view's name, ${HERE}.`,
    });
  }
  for (const made of schema.definers) {
    const exposed = made.name.startsWith(EXPOSED);
    if (!exposed && made.emptyPath) continue;
    failures.push({
      rule: "data-views-and-functions",
      where: { path: made.path, line: made.line },
      what: exposed
        ? `The function "${made.name}" runs with its creator's rights and anyone can call it.`
        : `The function "${made.name}" runs with its creator's rights and does not fix where names are looked up.`,
      fix: `${exposed ? 'Make it a plain function, or move it to a schema the app\'s address does not serve, such as "private", and' : "In the function,"} add "set search_path = ''" and write every name inside it with its schema, ${HERE}.`,
    });
  }
  return failures;
}

async function run(input: CheckInput): Promise<CheckOutcome> {
  const paths = input.files.filter((path) => path.startsWith(MIGRATIONS) && path.endsWith(".sql"));
  const asked = input.only === undefined || paths.some((path) => input.only?.has(path));
  if (!asked) return { failures: [] };
  const statements = [];
  // By name, which starts with the time each was made: the order the database takes them in.
  for (const path of [...paths].sort()) {
    statements.push(...statementsOf(path, (await input.read(path)) ?? ""));
  }
  const failures = faultsIn(schemaOf(statements));
  if (input.fast || input.staged || input.only !== undefined) return { failures };
  if (paths.length === 0) return { failures };
  const advisors = await askAdvisors(input);
  return {
    failures: [...failures, ...advisors.failures],
    ...(advisors.not_run === undefined ? {} : { not_run: [advisors.not_run] }),
  };
}

export const accessRules: Check = {
  name: "access-rules",
  rules: [
    "data-rls-on-every-table",
    "data-grants-explicit",
    "data-policy-never-true",
    "data-views-and-functions",
    "data-advisors-clean",
  ],
  fast: true,
  bypassable: false,
  run,
};
