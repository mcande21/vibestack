# Proposal: Find out how staging, production and undo work on Vercel's free plan

Tracked in: [mcande21/vibestack#4](https://github.com/mcande21/vibestack/issues/4)

## Why

A merge puts a change on staging and only the person's "ship it" puts it live; "undo" brings the previous version back (spec 4.3, 8.4; owner's decisions, 4 December 2026). How to hold staging and production apart on Vercel's free plan is not settled, and the release commands cannot be designed until it is (spec 12.4, spike 14). Two smaller questions about Vercel ride along (spikes 6 and 11).

## What Changes

Research only. Nothing here ships.

- Answer the questions below and write the findings to `docs/research/vercel-release.md`, conclusion first, each fact with where it was checked and on what date.
- Recommend one option where there is a choice, with what it costs and what it rules out.
- Put anything the owner must choose in `docs/build/open-questions.md` with the default the build uses meanwhile.
- Correct the product specification's section 15 (sources) and any change in `openspec/changes/` that the findings prove wrong.

### Questions to answer

1. Staging and production on the free plan: a release branch, a promoted deployment, or a custom environment? For each: what the person sees, what it costs, and what breaks.
2. What can "undo" reach back to, how fast, and for how long are earlier deployments kept?
3. How does each environment get its own settings, so that staging and previews use the development database and production uses the production one, never crossed?
4. How does "ship it" learn that the staged version is the one that passed the checks?
5. Do the checks fit in the Vercel build? Measure a deploy of the template with and without them.
6. The exact form of adding a sensitive setting with no prompt, in bash, zsh, PowerShell and cmd.
7. Can Vercel be connected to a GitHub repository from the command line, or must the person click? If they must, record the exact link and what they see.

Requirements covered: none. Source: Spec 8.4; spec 12.4, spikes 6, 11 and 14. Phase: 1.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- None.

## Impact

- `docs/research/vercel-release.md`, and rows in `docs/build/open-questions.md`.
- Feeds: `add-check-runners`, `add-setup-vercel`, `add-ship-and-undo`.
- Guides affected: None.

## Out of scope

- Building anything. The changes this feeds do the building.
- Working around a human check, or creating an account for anyone. Where a step needs a person, the finding is that it needs a person.

## Needs from the owner

- A Vercel account on the free plan connected to a throwaway GitHub repository.

## Open questions

- None of the rows in `docs/build/open-questions.md` affects this change. It may add rows.

## Needs

- Needs: Nothing.
- Unblocks: `add-check-runners`, `add-setup-vercel`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
