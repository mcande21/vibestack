# Tasks

## 0. Rulings of 7 December 2026

The owner ruled on the first wave of research (`docs/build/decisions.md`). Build each of these with the group it belongs to.

- [ ] 0.1 "Ship it" moves the `release` branch to the staged commit; nothing else writes to `release` (D28).
- [ ] 0.2 Undo reaches one step; a second undo in a row changes nothing and offers to release an older version again (D29).
- [ ] 0.3 After an undo, the next "ship it" must make the new version live: check the promotion step the research describes (D29).
- [ ] 0.4 The first-release checklist tells the person to read Vercel's terms for what the free plan may be used for (D31).
- [ ] 0.5 Apply production migrations by the web-only road where the database's port is refused (D24).

## 1. Design

- [ ] 1.1 Read the findings of `spike-vercel-release`: how the staged version is put live, what undo can reach back to, how the staged version is tied to green checks.
- [ ] 1.2 Check each Vercel and Supabase command the release uses against current documentation and add it to the product specification's section 15 with the date.
- [ ] 1.3 Write `design.md`: `ship` and `undo` with their flags, exit codes and JSON shapes; the flags that carry the separate yes for a deletion and for going on with test email; how "first release" is found by looking, not by a stored flag; what `plumb-ship` says and what the commands do.

## 2. The commands

- [ ] 2.1 The pure function that sorts pending migrations into those that only add and those that delete data or a column. When it cannot tell, it says "deletes".
- [ ] 2.2 The pure function that turns archived changes since the last release and the pending migrations into the plain summary.
- [ ] 2.3 `plumbwell ship`: the plan with no `--yes`; the stop for each deletion; the stop for test email on the first release; apply migrations to production; put the staged version live; check the live app and sign-in; return the address.
- [ ] 2.4 `ship` refuses a staged version whose checks were not green, and puts nothing live when a migration fails.
- [ ] 2.5 `plumbwell undo`: the plan with no `--yes`; put the previous version live; touch nothing in the database; say so.
- [ ] 2.6 Register both commands. Neither has a way to delete a project or drop data on its own.

## 3. The skill

- [ ] 3.1 `skills/plumb-ship/SKILL.md`: merge when every check is green and never around a red one; the three things to try after a merge; "ship it" only on the person's word; the first-release checklist; "undo that". It names no one agent's feature.
- [ ] 3.2 Copy the skill into the template by the command that copies skills, not by hand.

## 4. Unit tests

- [ ] 4.1 The migration sorter: adds, drops, renames, truncates and what it cannot read.
- [ ] 4.2 `ship`: no `--yes` changes nothing; a deletion without its own yes exits 10; a failed migration leaves the live version; nothing to ship exits 0.
- [ ] 4.3 `undo`: nothing to go back to exits 1; the database module is never called.
- [ ] 4.4 Test email: told and stopped the first time; goes ahead with the recorded answer; "not known" does not release.

## 5. Finish

- [ ] 5.1 Walk a merge, a release and an undo once on the owner's accounts, and note in `design.md` what was run where and how long undo took.
- [ ] 5.2 Update `packages/plumbwell/AGENTS.md` and `skills/AGENTS.md`, and run `pnpm guides:check`.
- [ ] 5.3 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
