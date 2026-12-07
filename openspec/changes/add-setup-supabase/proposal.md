# Proposal: Set-up: two Supabase projects

Tracked in: [mcande21/vibestack#34](https://github.com/mcande21/vibestack/issues/34)

## Why

A beginner's instinct is one database for everything, and then a bad migration during development hits the only data there is. A generated app has two Supabase projects from the first day, development and production, so nothing done while building can touch real data (decision record 0009). They are created directly with Supabase's own tools (decision record 0008), with no Docker (owner's decision, 4 December 2026). This uses both projects of the free plan, and the person has to be told before the second one is made (spec 8.4).

## What Changes

- The Supabase steps of `plumbwell setup`, added to its registry (spec 8.1, steps 2 to 7):
  - **Sign-in**, by a link in a cloud agent; a token kept where the agent's environment keeps secrets where there is no other way.
  - **Organisation**: the only one is used; several are a question.
  - **Two projects**, development and production, created after set-up has said that this uses both free projects and the plan has been accepted with `--yes` (FR-SCAF-015).
  - **Waiting until each is ready**, with progress.
  - **Keys fetched** and the development settings written where the agent runs. Only the publishable and secret keys are used, never the legacy ones (spec 8.3).
  - **The starter migration applied to both**, and types generated from development, against the remote projects.
- The non-secret identity of both projects is written to `.plumbwell/project.json`.
- Setting Supabase's sign-in addresses to match the deployed addresses is declared here as a function and called by `add-setup-vercel` once the addresses exist (spec 8.1, step 11).

Requirements covered: FR-SCAF-015. Phase: 1.

Design waits on: `spike-supabase-automation` (which commands run with no Docker, creating projects with no prompt, where the database password lives, setting sign-in addresses).

## Capabilities

### New Capabilities

- `setup-supabase`: the steps of set-up that give an app its development and production databases.

### Modified Capabilities

- None.

## Impact

- `packages/plumbwell`: the Supabase steps and the one module that calls Supabase.
- Guides affected: `packages/plumbwell/AGENTS.md` (the new steps; the module that talks to Supabase; the rule that every database command targets a remote project).

## Out of scope

- The starter schema itself and sign-in in the app (`add-auth-and-starter-schema`; FR-SCAF-006 is its requirement, this change applies what it wrote).
- Settings on Vercel and the first deploy (`add-setup-vercel`).
- The Vercel Marketplace path (spec 8.2). The spike says whether it is worth keeping.
- The message for a full free plan or a paused project (`add-error-catalogue`). This change returns the failure with a stable code for it.
- Connecting the agent to the projects (`add-service-connections`).

## Needs from the owner

- A Supabase account with both free projects unused, or a throwaway organisation, to try the steps.

## Open questions

- D1: answered, directly with the Supabase tools.
- D7: answered, two projects from the first day.
- Where the generated database password lives is not a row yet; the spike answers it. Default until then: it is not kept by Plumbwell at all if no command needs it.
- D24: answered 7 Dec 2026 (from wave 0 research). A road that needs only web traffic (the agent's own connection to Supabase, or continuous integration); to be confirmed by a trial against a hosted project.
- D23: answered 7 Dec 2026 (from wave 0 research). A token kept where the agent's environment keeps secrets; a plain variable only where there is nothing better, said plainly, narrowest token, with a reminder to remove it.

## From wave 0 research

Findings of 4 December 2026 to design to. `docs/research/wave-0-findings.md` has the whole list; nothing here changes a requirement.

- No stored database password is needed when every command uses a signed-in session; `config push` sets the sign-in addresses; wait for the project to report healthy before the next step; the two-project limit is counted for the person across organisations, and the message before creating says so (`docs/research/supabase-automation.md`).
- Every database command passes the full remote flag. `db push` uses the database's own port, which a cloud agent may not reach.

## Needs

- Needs: `add-setup-flow`, `add-auth-and-starter-schema`, `spike-supabase-automation`.
- Unblocks: `add-setup-vercel`, `add-service-connections`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
