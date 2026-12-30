import { describe, expect, it } from "vitest";
import { loadRecording } from "../../../../scripts/harness/recordings.mjs";
import { accessRules, faultsIn } from "../../src/checks/access-rules.js";
import { ADVISORS_ARGS, ADVISORS_PROGRAM, decideAdvisors } from "../../src/checks/advisors.js";
import { CannotKnow } from "../../src/checks/check.js";
import { schemaOf, statementsOf } from "../../src/checks/sql.js";
import { appOf } from "./fixtures.js";

const GOOD = `
-- People's recipes.
create table public.recipes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id),
  title text not null default 'a; b'
);
comment on table public.recipes is 'Recipes -- one row each';
revoke all on table public.recipes from anon, authenticated;
grant select, insert on table public.recipes to authenticated;
alter table public.recipes enable row level security;
create policy "Owners read" on public.recipes for select to authenticated
  using ((select auth.uid()) = owner_id);
create view public.titles with (security_invoker = true) as select title from public.recipes;
create function private.touch() returns trigger language plpgsql security definer
  set search_path = '' as $$ begin new.at = now(); return new; end; $$;
`;

const faults = (sql: string) => faultsIn(schemaOf(statementsOf("m.sql", sql)));
const rules = (sql: string) => faults(sql).map(({ rule }) => rule);
/** A table that is right, with one more statement after it. */
const and = (sql: string) => rules(`${GOOD}\n${sql}`);

describe("reading migrations", () => {
  it("splits statements at the right semicolons and keeps their lines", () => {
    const found = statementsOf("m.sql", GOOD);
    expect(found).toHaveLength(8);
    expect(found[0]).toMatchObject({ line: 3, explained: true });
    expect(found[1]).toMatchObject({ line: 8, explained: false });
    expect(found.at(-1)?.body).toContain("return new;");
  });

  it("says it cannot know when a quote is never closed", () => {
    expect(() => statementsOf("m.sql", "select 'oops; create table a (id int);")).toThrow(
      CannotKnow,
    );
    expect(() => statementsOf("m.sql", "/* oops; create table a (id int);")).toThrow(CannotKnow);
    expect(() => statementsOf("m.sql", "do $$ begin; create table a (id int);")).toThrow(
      CannotKnow,
    );
  });
});

describe("the access-rules check on files", () => {
  it("passes a table that is locked, granted and has a policy", () => {
    expect(faults(GOOD)).toEqual([]);
  });

  it("fails a table with no lock, no policy or no grants, at the line that makes it", () => {
    const open = faults("\ncreate table if not exists Notes (id uuid);");
    expect(open.map(({ rule }) => rule)).toEqual([
      "data-rls-on-every-table",
      "data-grants-explicit",
    ]);
    expect(open[0]).toMatchObject({ where: { path: "m.sql", line: 2 } });
    expect(open[0]?.fix).toContain("alter table public.notes enable row level security;");
    expect(
      and("create table private.log (id uuid); alter table private.log enable row level security;"),
    ).toEqual(["data-rls-on-every-table"]);
  });

  it("follows later statements: a lock taken off, a table renamed, dropped or moved", () => {
    expect(and("alter table recipes disable row level security;")).toEqual([
      "data-rls-on-every-table",
    ]);
    expect(and('drop policy "Owners read" on recipes;')).toEqual(["data-rls-on-every-table"]);
    expect(and("create table old (id uuid); drop table old;")).toEqual([]);
    expect(
      and("alter table recipes rename to dishes; alter table dishes disable row level security;"),
    ).toEqual(["data-rls-on-every-table"]);
  });

  it("takes grants for every table at once, and defaults set before a table is made", () => {
    const locked = `enable row level security; create policy p on a for select to authenticated using (id = 1);`;
    expect(
      rules(`create table a (id int); alter table a ${locked}
        revoke all on all tables in schema public from anon; grant select on a to authenticated;`),
    ).toEqual([]);
    expect(
      rules(`alter default privileges in schema public revoke all on tables from anon, authenticated;
        create table a (id int); alter table a ${locked} grant select on a to authenticated;`),
    ).toEqual([]);
  });

  it("fails a policy that lets everyone change rows, or trusts what a person can edit", () => {
    expect(
      and("create policy p on recipes for insert to authenticated with check (true);"),
    ).toEqual(["data-policy-never-true"]);
    expect(and("create policy p on recipes to authenticated using ( TRUE );")).toEqual([
      "data-policy-never-true",
    ]);
    expect(
      and(
        "create policy p on recipes for select using ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');",
      ),
    ).toEqual(["data-policy-never-true"]);
  });

  it("lets everyone read only where a comment above says so", () => {
    const policy = "create policy p on recipes for select to anon using (true);";
    expect(and(policy)).toEqual(["data-policy-never-true"]);
    expect(and(`-- Every visitor may read the menu.\n${policy}`)).toEqual([]);
  });

  it("fails a view and a function that run with their creator's rights", () => {
    expect(and("create view v as select 1;")).toEqual(["data-views-and-functions"]);
    expect(and("create view v with (security_invoker = false) as select 1;")).toEqual([
      "data-views-and-functions",
    ]);
    expect(and("create view v as select 1; alter view v set (security_invoker = true);")).toEqual(
      [],
    );
    expect(
      and("create function f() returns int language sql security definer as $$ select 1 $$;"),
    ).toEqual(["data-views-and-functions"]);
    expect(
      and("create function private.f() returns int language sql security definer as 'select 1';"),
    ).toEqual(["data-views-and-functions"]);
  });

  it("does not trust what is hidden in a do block", () => {
    expect(and("do $$ begin alter table recipes disable row level security; end $$;")).toEqual([
      "data-rls-on-every-table",
    ]);
  });
});

describe("the advisors", () => {
  const answer = (name: string) => {
    const call = loadRecording(`supabase/${name}`).calls[0];
    return { ran: true, code: call?.exit_code ?? 0, stdout: call?.stdout ?? "" };
  };

  it("turn each finding into a failure with its rule, and leave notes out", () => {
    const { failures, not_run } = decideAdvisors(answer("advisors-findings"));
    expect(not_run).toBeUndefined();
    expect(failures.map(({ rule, where }) => [rule, where.path])).toEqual([
      ["data-views-and-functions", "the hosted database: public.v"],
      ["data-views-and-functions", "the hosted database: public.f"],
      ["data-rls-on-every-table", "the hosted database: public.recipes"],
      ["data-policy-never-true", "the hosted database: public.tags"],
    ]);
    expect(failures[0]?.fix).toContain("https://supabase.com/docs/guides/database/database-linter");
  });

  it("find nothing in a clean database", () => {
    expect(decideAdvisors(answer("advisors-clean"))).toEqual({ failures: [] });
  });

  it.each([
    ["the app is not connected", answer("advisors-not-linked"), "not connected"],
    ["nobody is signed in", answer("advisors-signed-out"), "SUPABASE_ACCESS_TOKEN"],
    ["the tool is not there", { ran: true, code: 1, stdout: "" }, "not installed"],
    ["npm is not there", { ran: false, code: -1, stdout: "" }, "not installed"],
    ["it takes too long", { ran: false, code: -1, stdout: "", timed_out: true }, "within a minute"],
    [
      "it fails and lists nothing",
      { ran: true, code: 1, stdout: '{"results":[]}' },
      "without saying why",
    ],
  ])("say they did not run when %s", (_when, outcome, why) => {
    const { failures, not_run } = decideAdvisors(outcome);
    expect(failures).toEqual([]);
    expect(not_run).toContain(why);
  });

  it("are asked after the files, always with the remote flag", async () => {
    const asked: string[][] = [];
    const given = {
      runProgram: async (name: string, args: string[]) => {
        asked.push([name, ...args]);
        return answer("advisors-not-linked");
      },
    };
    const files = { "supabase/migrations/1_a.sql": "create table a (id int);" };
    const outcome = await accessRules.run(appOf(files, given));
    expect(asked).toEqual([[ADVISORS_PROGRAM, ...ADVISORS_ARGS]]);
    expect(ADVISORS_ARGS).toContain("--remote");
    // What the files say stands, whatever became of the advisors.
    expect(outcome.failures.length).toBeGreaterThan(0);
    expect(outcome.not_run).toHaveLength(1);
  });

  it("are not asked with --fast or --staged, or when there is no migration", async () => {
    const files = { "supabase/migrations/1_a.sql": GOOD };
    expect(await accessRules.run(appOf(files, { fast: true }))).toEqual({ failures: [] });
    expect(await accessRules.run(appOf(files, { staged: true }))).toEqual({ failures: [] });
    expect(await accessRules.run(appOf({}))).toEqual({ failures: [] });
  });
});
