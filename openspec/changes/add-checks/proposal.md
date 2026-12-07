# Proposal: plumbwell check and its fix messages

Tracked in: [mcande21/vibestack#27](https://github.com/mcande21/vibestack/issues/27)

## Why

A rule without a check is advice, and models sometimes ignore advice (spec 11.2). The people Plumbwell is for cannot review their agent's code, so the rules that protect their data have to be held by something that runs. The owner ruled on 4 December 2026 that a failed check blocks, and that every failure carries a message written for the agent: what is wrong, where, and the exact fix, so that it is corrected in one more turn and not worked around. Every later layer (Git hooks, continuous integration, the Vercel build, the hooks for each agent) only calls these commands, so their names and the shape of a failure have to be settled first.

## What Changes

- `plumbwell check <name>` for each rule that can be checked, and `plumbwell check` to run them all (FR-METH-008; spec 7.6):
  - `secrets`: nothing that looks like a key in what is being committed, no settings file but the example tracked, and no secret under a `NEXT_PUBLIC_` name (spec 7.3, 11.2).
  - `boundary`: browser code imports no database client but the sign-in client and names no database address (FR-METH-004; spec 7.3, 7.4).
  - `access-rules`: every table has Row Level Security on and at least one policy, read from the migration files, and Supabase's database advisors pass against the hosted project (FR-FLOW-007; spec 7.3).
  - `imports`: code lives under its feature, a feature does not import another, and the secret key's module is imported only on the server (spec 7.3).
  - `changes`: code does not change without an open OpenSpec change, with the short path for a small fix (spec 7.3; owner's decision, 4 December 2026).
  - `generated`: no generated file was edited by hand; includes `conventions build --check` (spec 7.6).
- A failure names the rule's id, the place, the fault, the exact fix, the command to run again and the rule's body; `--json` gives the same as data (FR-METH-008).
- A registry of checks, one line each, so that a later change adds a check by adding a line.

Requirements covered: FR-METH-004, FR-METH-008, FR-FLOW-007. Phase: 1.

Design waits on: `spike-supabase-automation`, for how the database advisors run against a remote project with no Docker and what they need to sign in. Everything that reads files only is designed in `design.md` now.

## Capabilities

### New Capabilities

- `checks`: the `plumbwell check` subcommands and the message a failure gives.

### Modified Capabilities

- None.

## Impact

- `packages/plumbwell`: the `check` command, the registry of checks, one module per check. The first module that runs another program (the Supabase tool) arrives here, as the one place that does (conventions, section 2).
- The rule files in `conventions`: a check here that every `check` field names a real subcommand.
- Guides affected: `packages/plumbwell/AGENTS.md` (the registry of checks, the module that runs other programs, how a check is tested), `conventions/AGENTS.md` (a rule's `check` must be a registered name).

## Out of scope

- Where the checks run (Git hooks, continuous integration, the Vercel build): `add-check-runners`. This change's FR-FLOW-007 requirement is that the access-rule check exists and fails a table without Row Level Security; running it before a commit is that change's work.
- Hooks for each agent and the guard on destructive commands: `add-agent-hooks`.
- Bypassing a check with the person's yes, and the check that owned files are unedited: `add-owned-files`.
- The design checks: `add-design-checks`. Lint, type-check and the build are the template's own scripts (`add-template-app`); `add-check-runners` runs them beside these.
- A policy test per table: a library entry (owner's decision, 4 December 2026).

## Needs from the owner

- A Supabase project to try the advisors against, shared with `spike-supabase-automation`.

## Open questions

- D3 and D20 (data access): answered. The boundary check allows the sign-in client and the two accepted exceptions (decision record 0007).
- D2 (how secrets are captured): answered. The `secrets` fix message says to keep the key where the agent's environment keeps secrets, and names no one agent's feature (decision record 0011).
- D27: answered 7 Dec 2026 (from wave 0 research). `supabase db advisors` for now.
- D25: answered 7 Dec 2026 (from wave 0 research). Two tiers: an in-process Postgres before every commit, the app's own client against the development project before a merge; never `supabase test db`.

## From wave 0 research

Findings of 4 December 2026 to design to. `docs/research/wave-0-findings.md` has the whole list; nothing here changes a requirement.

- The advisors check reads the tool's JSON `code`, passes the full remote flag, and must choose between `db advisors` (planned for deprecation) and `issues` (`docs/research/supabase-automation.md`).
- A raw colour written as a Tailwind class is not caught by the design detector, so "a raw colour where a token exists" is a rule of Plumbwell's own and belongs here (`docs/research/design-tools.md`).
- New tables are granted to the signed-out role by default, so the access-rules check looks at grants as well as Row Level Security.

## Needs

- Needs: `add-conventions-build`, `spike-supabase-automation`.
- Unblocks: `add-design-checks`, `add-check-runners`, `add-agent-hooks`, `add-owned-files`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
