# Proposal: Set-up: Vercel, settings per environment and the first deploy

Tracked in: [mcande21/vibestack#35](https://github.com/mcande21/vibestack/issues/35)

## Why

The last chores of set-up are the ones beginners most often get wrong: copying keys into the right place for each environment, and pointing sign-in at the deployed address. A wrong key in the wrong environment means a preview that writes to real data; a missed address is the classic "works locally, breaks live" (spec 8.1). Set-up does all of it, with no editing by the person, and ends with two addresses: staging, where every merge lands, and production, which changes only on "ship it" (spec 8.4).

## What Changes

- The Vercel steps of `plumbwell setup`, added to its registry (spec 8.1, steps 8 to 11):
  - **Sign-in**, by a link in a cloud agent.
  - **A Vercel project connected to the GitHub repository**, so that every change gets a preview address. This is the part of FR-SCAF-009 that `add-setup-github` leaves to this change.
  - **Settings for each environment**, written where the agent runs and on Vercel with no editing by the person: development keys for previews and staging, production keys for production, the secret key marked sensitive (FR-SCAF-005; spec 8.3).
  - **Staging and production kept apart**: the main branch deploys to the staging address; production changes only on "ship it".
  - **The first deploy** to staging and to production, and both addresses returned (FR-SCAF-008).
  - **Sign-in addresses** set on each Supabase project to match, using the function `add-setup-supabase` provides.
- The non-secret identity of the Vercel project and team is written to `.plumbwell/project.json`.
- A cloud agent's settings are lost with its machine, so the settings step can be run alone at the start of a session to bring them back (spec 9.2).

Requirements covered: FR-SCAF-005, FR-SCAF-008. Phase: 1.

Design waits on: `spike-vercel-release` (how staging and production are held apart on the free plan, connecting the repository, adding a sensitive setting with no prompt on each shell).

## Capabilities

### New Capabilities

- `setup-vercel`: the steps of set-up that put an app on Vercel with the right settings in each environment and a first deploy to staging and production.

### Modified Capabilities

- None.

## Impact

- `packages/plumbwell`: the Vercel steps and the one module that calls Vercel.
- Guides affected: `packages/plumbwell/AGENTS.md` (the new steps; the module that talks to Vercel; the rule that the two sets of keys are never crossed).

## Out of scope

- "Ship it", undo and merging (`add-ship-and-undo`). This change makes the first production deploy as part of set-up, with the plan and `--yes`.
- The checks inside the Vercel build (`add-check-runners`).
- A custom domain. It is a library entry (spec 14).
- The temporary deploy before any account (`add-temporary-deploy`).
- The messages for an expired sign-in, several teams or a missing setting (`add-error-catalogue`). This change returns stable failure codes for them.

## Needs from the owner

- A Vercel account on the free plan and a throwaway GitHub repository to try the steps.

## Open questions

- D1: answered, directly with the Vercel tool; the Marketplace path is not built here.
- D7: answered, two databases, so every setting exists twice.
- How staging and production are kept apart on the free plan is a spike (owner's table, 4 December 2026). Default until it reports: the main branch's deployment is staging.

## Needs

- Needs: `add-setup-github`, `add-setup-supabase`, `spike-vercel-release`.
- Unblocks: `add-ship-and-undo`, `add-set-up-change`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
