# Proposal: Find out how each agent finds skills and runs hooks

Tracked in: [mcande21/vibestack#2](https://github.com/mcande21/vibestack/issues/2)

## Why

Everything Plumbwell ships is an Agent Skill, an `AGENTS.md` or an MCP configuration (decision record 0001), and the workflow rests on each agent finding the pinned skills and, where it can, running hooks (spec 7.2, 9.1). `docs/research/hooks.md` surveyed hooks from documentation; this spike tries them, and settles three questions the specification leaves open (spec 12.4, spikes 2, 8 and 9).

## What Changes

Research only. Nothing here ships.

- Answer the questions below and write the findings to `docs/research/agent-surfaces.md`, conclusion first, each fact with where it was checked and on what date.
- Recommend one option where there is a choice, with what it costs and what it rules out.
- Put anything the owner must choose in `docs/build/open-questions.md` with the default the build uses meanwhile.
- Correct the product specification's section 15 (sources) and any change in `openspec/changes/` that the findings prove wrong.

### Questions to answer

1. Where does each supported agent look for skills, does it read `.agents/skills/`, and how is a skill called by name?
2. Which hook events does each agent have today, what does a blocking hook return, and where is the hook file kept? Correct `docs/research/hooks.md` where it is out of date.
3. With the Superpowers plugin turned on and the pinned copies in the repository, does a session see each skill twice, and does it change what the agent does?
4. Does naming `using-superpowers` on the first line of `AGENTS.md` make an agent check for a skill as reliably as the plugin's own hook does? Try the same five requests both ways in each agent.
5. Where does each agent read its MCP configuration for one project, and can a server be scoped to that project?
6. What is the smallest hook file per agent that calls one `plumbwell` command and blocks on its exit code?

Requirements covered: none. Source: Spec 9.1; spec 12.4, spikes 2, 8 and 9. Phase: 1.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- None.

## Impact

- `docs/research/agent-surfaces.md`, and rows in `docs/build/open-questions.md`.
- Feeds: `add-workflow-layer`, `add-agent-hooks`, `add-service-connections`.
- Guides affected: None.

## Out of scope

- Building anything. The changes this feeds do the building.
- Agents beyond the ones the product specification supports (spec 9.1).
- Working around a human check, or creating an account for anyone. Where a step needs a person, the finding is that it needs a person.

## Needs from the owner

- A session in each supported agent. Nothing else.

## Open questions

- None of the rows in `docs/build/open-questions.md` affects this change. It may add rows.

## From wave 0 research

Findings of 4 December 2026 to design to. `docs/research/wave-0-findings.md` has the whole list; nothing here changes a requirement.

- From `docs/research/testing-agent-runs.md`: one agent's documentation says a bare mode that skips the guide and skills is to become the default for runs with no person present. The findings so far are from documentation only; the proposal's "this spike tries them" still waits on the trials.

## Needs

- Needs: Nothing.
- Unblocks: `add-workflow-layer`, `add-agent-hooks`, `add-service-connections`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
