# Design: plumbwell check and its fix messages

Everything but the advisors reads files only. The advisors' part is built and tested from recordings, and has not been run on a hosted project ("The advisors", below).

## Relies on

- `docs/conventions.md`, sections 2 (pure centre; one module runs other programs; fail closed), 3 (the registry), 4 (commands), 5 (outside services) and 6 (secrets). It proposes no change to them.
- Decision records 0001, 0003, 0007 and 0011.
- `docs/research/conventions-catalogue.md` (the fix-message form) and `docs/research/hooks.md` (the list of checks and their time targets).
- `openspec/changes/add-runtime-cli/design.md` and `openspec/changes/add-conventions-build/design.md`.

## The contract other changes rely on

**Commands.** `plumbwell check` runs every check; `plumbwell check <name>` runs one. Names: `secrets`, `boundary`, `access-rules`, `imports`, `changes`, `generated`. Later changes add `guides` (wrapping `guides check`), `design`, `design-file` and `owned` by adding a line to the registry.

**Flags.** `--json`; `--staged` (look only at what is about to be committed); `--fast` (only checks marked fast: no network, under about two seconds); `--files <paths>` (only these files, for a hook that fires after an edit).

**Exit.** 0 every check held. 1 at least one failed, or could not run. 10 only when a check needs a sign-in a person must give.

**A check** is one line in `src/checks/registry.ts`:

```ts
export interface Check {
  name: string; // "access-rules"
  rules: string[]; // ids of the rules it holds
  fast: boolean;
  bypassable: boolean; // false for secrets and access-rules
  run(input: CheckInput): Promise<Failure[]>;
}
```

**A failure**, as text:

```
check: data-rls-on-every-table        FAILED
where: supabase/migrations/20261204_add_recipes.sql, line 3
what:  The table "recipes" is created without Row Level Security.
fix:   Add "alter table public.recipes enable row level security;" and one
       policy per operation, in this same file. Then run: plumbwell check access-rules
read:  .agents/skills/plumb-conventions/references/data-rls-on-every-table.md
```

and as data: `{ "status": "failed", "code": "checks", "failures": [{ "check", "rule", "where": { "path", "line" }, "what", "fix", "rerun", "read" }], "not_run": [{ "check", "why" }] }`.

`fix` starts from the rule file's `fix` field, with the names from the fault filled in. `what` is one plain sentence a person could also read.

## The advisors

`npx --no-install supabase db advisors --remote --type security --fail-on warn --output-format json`, in the app's folder, after the migration files are read, with a limit of one minute. It needs the app linked to its project and a sign-in (`supabase login`, or `SUPABASE_ACCESS_TOKEN`). The answers were recorded from version 3.5.0 on 30 December 2026: signed out and not linked as they are, and findings and a clean database from a throwaway Postgres on the machine, since there was no project to ask. The command stays in one file, `packages/plumbwell/src/checks/advisors.ts` (D27).

- A finding of level WARN or ERROR is a failure. Five or so are matched to the rule they are about; any other is `data-advisors-clean`.
- When they cannot answer, the files' result stands and the output says the advisors did not look, and why. It is exit 0, as the spec's scenario asks, and not exit 10: working with no project yet is normal.
- They are not asked with `--fast`, `--staged` or `--files`, or while there is no migration.

## Where the build differs from the plan

- **`--small-fix` is the short path.** The plan had no way for an agent to say so. The check then holds it to what "small" means in the app's guide: at most five files, no new page, nothing under `supabase`. The pre-commit hook of `add-check-runners` passes it on from whatever that change chooses.
- **`run` returns `{ failures, not_run? }`,** not a bare list, so that a part left out can be said without failing the check. A check that knows nothing throws `CannotKnow`.
- **`guides` is registered now,** since `guides check` was built beside it.
- **`fix` is written in the check** with the names from the fault, in the words of the rule file's `fix`, and not cut from it: most rules cover several faults, each with its own fix.
- **`data-grants-explicit` has a check.** The reader sees grants, so the rule file now names `access-rules`.
- **Browser code is followed through what it imports,** not only read where it says `'use client'`: an import two files away reaches the browser too.
- **A run from a folder inside the app does not pass.** Found when trying it: it saw no files and held.

## What the file checks can miss

An import built at run time; a table changed inside a function; a policy whose words are true for everyone in a longer way than `true`; a key of a shape not on the list. The advisors, the access-rule tests and review are the other locks.

## Choices

- **Checks read text, not a parsed program,** where that is enough: the boundary and import checks look at import lines and the `'use client'` and `import 'server-only'` markers. It keeps them under two seconds and free of a dependency. The design says so in the rule's body, with what it can miss.
- **The migration reader is a small one of our own** for `create table`, `enable row level security` and `create policy`; the advisors are the second opinion on the real database.
- **A check that cannot know does not pass** (fail closed). It is listed under `not_run` with the reason.
- **Key shapes start narrow**: the known shapes for Supabase, Vercel and the first services, widened with evidence, so that false alarms do not teach everyone to ignore the check.

## Run on

Run on Linux on 30 December 2026. To be run on Windows before the change is accepted: reading staged files through Git, and path separators in `where`. The advisors need the owner's Supabase project.

## Tests deferred

- The advisors against a real project: `add-test-sandbox`, with the owner's sandbox keys. Planted faults in a scratch app are in the command loop.
