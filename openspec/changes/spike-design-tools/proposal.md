# Proposal: Find out which design rules block, and what shadcn's own tools add

Tracked in: [mcande21/vibestack#5](https://github.com/mcande21/vibestack/issues/5)

## Why

The design checks adopt Impeccable's detector and Vercel's design guidelines (spec 7.5). The trial in `docs/research/frontend-design-tools.md` showed that the detector works; it did not decide which findings should stop a commit, and it did not look at shadcn's own tools (spec 12.4, spikes 12 and 13).

## What Changes

Research only. Nothing here ships.

- Answer the questions below and write the findings to `docs/research/design-tools.md`, conclusion first, each fact with where it was checked and on what date.
- Recommend one option where there is a choice, with what it costs and what it rules out.
- Put anything the owner must choose in `docs/build/open-questions.md` with the default the build uses meanwhile.
- Correct the product specification's section 15 (sources) and any change in `openspec/changes/` that the findings prove wrong.

### Questions to answer

1. Run the detector over a small set of pages, some good and some poor. Which rules are right every time (they can block) and which are a matter of taste (they advise)?
2. Does the rendered scan run in each agent's cloud environment, and what does it need? If it does not, what does the source scan miss?
3. How long do the source scan and the rendered scan take on the template, and do they fit before a commit?
4. shadcn's own MCP server and skills: what they do, their licence, and whether they join the pinned set or duplicate what is there.
5. How is the detector's version pinned and its telemetry kept off, checked again against its current documentation?

Requirements covered: none. Source: Spec 7.5; spec 12.4, spikes 12 and 13. Phase: 1.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- None.

## Impact

- `docs/research/design-tools.md`, and rows in `docs/build/open-questions.md`.
- Feeds: `add-design-checks`.
- Guides affected: None.

## Out of scope

- Building anything. The changes this feeds do the building.
- Agents beyond the ones the product specification supports (spec 9.1).
- Working around a human check, or creating an account for anyone. Where a step needs a person, the finding is that it needs a person.

## Needs from the owner

- Nothing.

## Open questions

- None of the rows in `docs/build/open-questions.md` affects this change. It may add rows.

## Needs

- Needs: Nothing.
- Unblocks: `add-design-checks`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
