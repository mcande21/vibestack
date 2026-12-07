# Proposal: Merge when green, ship it, and undo

Tracked in: [mcande21/vibestack#37](https://github.com/mcande21/vibestack/issues/37)

## Why

Two things are true of the people Plumbwell is for. They should not have to approve every merge of work they cannot read, and nothing should reach their real users without their word. The owner settled both on 4 December 2026: the agent merges a change when every check is green, and that only updates staging; going live is a separate "ship it" that the person says; "undo" puts the previous version back and the database is not reversed (spec 4.2, 4.3, 8.4). Without this change a generated app can be built but not released, and a bad release cannot be taken back.

## What Changes

- **Merge when green.** The agent merges a change's pull request when every check is green, without asking. The merge updates the staging address on the development database and never what real users see (FR-SHIP-001).
- **Things to try.** After a merge the agent gives the staging address and three things to try, specific to the change, for a phone and a desktop (FR-FLOW-008).
- **`plumbwell ship`.** Shows in plain words what will change for real users since the last release: the features and the database changes. Anything that deletes data or a column is shown apart and needs its own yes. Then it applies the pending migrations to production, puts the staged version live, checks that the live app answers and that sign-in works, and gives the address (FR-SHIP-002).
- **The first release.** A checklist first: the email service, sign-in settings for real users, the plans' limits; a custom domain is offered (FR-FLOW-009). The release does not go ahead on Supabase's test email without the person being told and offered the email entry (FR-SHIP-004).
- **`plumbwell undo`.** Puts the previous version live again within about a minute. The database is not reversed; a data problem is fixed by a new change (FR-SHIP-003).
- **The `plumb-ship` skill**, which the agent's guide sends "ship it" and "undo that" to. It holds the wording and the judgment; the commands hold the procedure (decision record 0003).

Requirements covered: FR-SHIP-001, FR-SHIP-002, FR-SHIP-003, FR-SHIP-004, FR-FLOW-008, FR-FLOW-009. Phase: 1.

Design waits on: `spike-vercel-release` (a release branch or a promoted deployment, what undo can reach back to, how "ship it" knows the staged version passed the checks).

## Capabilities

### New Capabilities

- `release`: how a change reaches staging, how the person puts it live, and how they take it back.

### Modified Capabilities

- None.

## Impact

- `packages/plumbwell`: the `ship` and `undo` commands and the pure function that sorts pending migrations into those that only add and those that delete.
- `skills`: the new skill `plumb-ship`.
- Guides affected: `packages/plumbwell/AGENTS.md` (the two commands); `skills/AGENTS.md` (the new skill in its list).

## Out of scope

- The checks and where they run (`add-checks`, `add-check-runners`). This change relies on them being green.
- The rule that every database change adds first and removes later. It is a rule in the catalogue (`add-conventions-catalogue`); undo depends on it and says so.
- The email service and the custom domain themselves. They are library entries; this change offers them.
- Reversing a database. Not built, by the owner's ruling.
- The review before a deploy (phase 2, spec 14).

## Needs from the owner

- An app set up on the owner's accounts to try a merge, a release and an undo.

## Open questions

- None of the rows in `docs/build/open-questions.md` is open for this change. The owner's rulings of 4 December 2026 on merging, "ship it", undo and test email are the source.
- How staging is kept apart from production on the free plan is the spike's question. Default until it reports: the main branch's deployment is staging.
- D28 and D29: answered 7 Dec 2026 (from wave 0 research). D28: a branch named `release` is production and main is staging; to be confirmed on a free account. D29: undo reaches one step; a second undo in a row offers to release an older version again.
- D31: answered 7 Dec 2026 (from wave 0 research). Set-up finds an organisation-owned repository before creating anything on Vercel; whether an agent-authored commit deploys is the first thing tried with a real account; the first-release checklist points to Vercel's terms.

## From wave 0 research

Findings of 4 December 2026 to design to. `docs/research/wave-0-findings.md` has the whole list; nothing here changes a requirement.

- "Ship it" moves the release branch to the staged commit, fast-forward only, with promote as the fallback; it always checks what is live and promotes when automatic assignment is off (`docs/research/vercel-release.md`).
- "Undo" reaches one release back on the free plan; after it the release branch can disagree with what is live, and the next release must be promoted. A hook refuses any other push to the release branch.

## Needs

- Needs: `add-setup-vercel`, `add-check-runners`, `add-agent-guides-to-template`.
- Unblocks: `verify-phase-1`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
