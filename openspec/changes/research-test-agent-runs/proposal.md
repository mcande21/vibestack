# Proposal: Testing research: checking what an agent does with what we ship

Tracked in: [mcande21/vibestack#9](https://github.com/mcande21/vibestack/issues/9)

## Why

Half of what Plumbwell ships is words for an agent: the guide, the routing table, the skills, the concierge's voice. Whether they work is a question about what an agent then does, and a unit test cannot answer it. Today the only way to find out is for the owner to sit through a session. The exit criteria of both phases are stated as journeys completed by agents with no command typed by the person (spec 14), and the success measures count such runs (spec 12.1). The owner asked for this research on 4 December 2026.

## What Changes

Research only. Nothing here ships and no test tool is added to the repository.

- Answer the questions below and write the findings to `docs/research/testing-agent-runs.md`, conclusion first, each fact with where it was checked and on what date.
- Run one tiny case (a guide with a two-row routing table and two requests) through one agent with no person present, and score it both ways.
- Recommend one option where there is a choice, with what it costs and what it rules out.
- Put anything the owner must choose in `docs/build/open-questions.md` with the default the build uses meanwhile.
- Correct the product specification's section 15 (sources) and any change in `openspec/changes/` that the findings prove wrong.

### Questions to answer

1. **Running an agent with no person present.** How is each supported agent started from a command with a prompt, a folder and a limit on what it may do? Check each against its current documentation. What does one run cost in time and money?
2. **Standing in for the person.** Compare fixed replies ("yes", "done"), a second model playing the builder persona, and a script of replies for each journey. Which gives the same result twice?
3. **What is scored.** Split the measures in two. Facts read from the result: `doctor` passes, the change is archived, no secret is in the transcript, the person was asked to type no command, owned files are unedited. Judgments on the transcript: the voice rules (spec 6.4), one action in each message. How is each kind scored, and by what?
4. **Three sizes of test.** Does the right skill load for a request (the routing table)? Does one step go right (a proposal has its access section)? Does a whole journey complete? What does each size cost, and which catches what?
5. **The same answer twice.** How many runs does a case need before a pass means something? How are model versions pinned?
6. **The cheap layer.** What can be checked about a skill with no agent at all (its header, its length, the paths and commands it names), fast enough for `pnpm check`?
7. **What exists.** Survey the current tools for testing skills and agents, with licence and upkeep. Adopt before building.
8. **Reference features.** The exit criteria name three reference features for the first phase and ten for the second. Propose them.

Requirements covered: none. Source: Spec 12.1, 12.2; owner's request, 4 December 2026. Phase: 1.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- None.

## Impact

- `docs/research/testing-agent-runs.md`, and rows in `docs/build/open-questions.md`.
- Feeds: `research-test-architecture`, `verify-phase-1`.
- Guides affected: None.

## Out of scope

- Building anything. The harness is built by `add-test-harness`, after `research-test-architecture` and the owner's ruling.
- Agents beyond the ones the product specification supports (spec 9.1).
- Working around a human check, or creating an account for anyone. Where a step needs a person, the finding is that it needs a person.

## Needs from the owner

- Leave to run agents with no person present, and a spending limit for the trial.

## Open questions

- None of the rows in `docs/build/open-questions.md` affects this change. It may add rows.

## Needs

- Needs: Nothing.
- Unblocks: `research-test-architecture`, `add-agent-runs`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
