# Proposal: Testing research: a standing sandbox of real accounts

Tracked in: [mcande21/vibestack#8](https://github.com/mcande21/vibestack/issues/8)

## Why

Set-up, "ship it" and "undo" only mean something against real GitHub, Supabase and Vercel. Trying them today means making accounts and projects by hand each time, waiting minutes for each project, and meeting the free plans' limits: the journey itself uses both free Supabase projects. Without a sandbox that stands ready, every provisioning change is checked once, slowly, by the owner. The specification plans a scheduled provisioning test (spec 12.2) but not the place it runs in. The owner asked for this research on 4 December 2026.

## What Changes

Research only. Nothing here ships and no test tool is added to the repository.

- Answer the questions below and write the findings to `docs/research/testing-cloud-sandbox.md`, conclusion first, each fact with where it was checked and on what date.
- Create and delete one project on each service by hand with its command-line tool, timing each step. Keep nothing running afterwards.
- Recommend one option where there is a choice, with what it costs and what it rules out.
- Put anything the owner must choose in `docs/build/open-questions.md` with the default the build uses meanwhile.
- Correct the product specification's section 15 (sources) and any change in `openspec/changes/` that the findings prove wrong.

### Questions to answer

1. **What stands ready.** Which accounts, organisations, repositories and projects does a sandbox need so that set-up can be tried from any point in its flow? Who makes them? Plumbwell never creates an account for a person, so the owner does, once.
2. **Limits and waits.** For each service on its free plan: how many projects, how long to create and to delete one, what pauses or expires, and what a second run in the same hour meets.
3. **Reuse or make new.** Compare keeping a pool of projects that are emptied between runs with making and deleting them each run. What cannot be emptied and must be made new?
4. **Trying one step.** How does an agent try the Vercel step alone, with GitHub and Supabase already as that step expects them? What saved states does that need?
5. **Keeping the tear-down away from people.** The sandbox must delete and empty things; nothing Plumbwell ships may delete a cloud project without a yes. Where does the sandbox's code live so that it can never be reached from a shipped package, and how is it held to resources whose names carry a sandbox mark?
6. **Keys.** Which keys does the sandbox need, with what smallest reach, and where are they kept: the agent's own secret settings and the continuous-integration secrets, never the repository. Which network hosts must be allowed?
7. **What it cannot try.** Making an account, the first sign-in and anything behind a human check stay with a person. List them, so that the walk-through at the end of the phase covers exactly those.
8. **Cost and time** of one full run, and how often it should run by itself.

Requirements covered: none. Source: Spec 12.2; owner's request, 4 December 2026. Phase: 1.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- None.

## Impact

- `docs/research/testing-cloud-sandbox.md`, and rows in `docs/build/open-questions.md`.
- Feeds: `research-test-architecture`.
- Guides affected: None.

## Out of scope

- Building anything. The harness is built by `add-test-harness`, after `research-test-architecture` and the owner's ruling.
- Working around a human check, or creating an account for anyone. Where a step needs a person, the finding is that it needs a person.

## Needs from the owner

- Throwaway accounts on the three services, or the owner's say on which existing ones may be used. A decision, at the end, on whether a paid plan is worth it for the sandbox.

## Open questions

- None of the rows in `docs/build/open-questions.md` affects this change. It may add rows.

## Needs

- Needs: Nothing.
- Unblocks: `research-test-architecture`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
