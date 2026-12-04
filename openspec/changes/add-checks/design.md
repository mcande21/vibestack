# Design: plumbwell check and its fix messages

The part that runs Supabase's database advisors waits on `spike-supabase-automation`. Everything below reads files only and is designed now.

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

## Choices

- **Checks read text, not a parsed program,** where that is enough: the boundary and import checks look at import lines and the `'use client'` and `import 'server-only'` markers. It keeps them under two seconds and free of a dependency. The design says so in the rule's body, with what it can miss.
- **The migration reader is a small one of our own** for `create table`, `enable row level security` and `create policy`; the advisors are the second opinion on the real database.
- **A check that cannot know does not pass** (fail closed). It is listed under `not_run` with the reason.
- **Key shapes start narrow**: the known shapes for Supabase, Vercel and the first services, widened with evidence, so that false alarms do not teach everyone to ignore the check.

## Run on

Linux. To be run on Windows before the change is accepted: reading staged files through Git, and path separators in `where`. The advisors need the owner's Supabase project.

## Tests deferred

- The checks run against a scaffolded app with real faults planted (spec 12.2), and the advisors against a real project on a schedule. `add-test-harness` takes them up.
