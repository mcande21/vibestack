# Proposal: The assessment of where the agent is

Tracked in: [mcande21/vibestack#16](https://github.com/mcande21/vibestack/issues/16)

## Why

We bet that a person opens their agent wherever it happens to be and pastes the start line without thinking about where they are: in a cloud agent or on a laptop, in an empty repository, in someone else's project, or in none (spec 5.5; owner's decision, 4 December 2026). If the first action is "create", the app lands on top of unrelated work or in a place it cannot be pushed from. So the first action is always to look, and the agent chooses its path from the answer.

## What Changes

- `create-plumbwell --assess` reports where the agent is: a cloud agent or a local machine; an empty repository, an empty folder, a Plumbwell app, unrelated work, or no repository; what is installed; what is signed in (FR-SCAF-013; spec 5.5).
- The report names one recommended next step for each finding, following the table in the product specification, section 5.5.
- `create-plumbwell` refuses to scaffold over unrelated work, with or without `--assess` having been run first (FR-SCAF-013).
- It is a command with `--json`, so the same answer drives every agent (spec 5.5). It changes nothing on the machine and reaches the network only to see whether a sign-in is alive.

Requirements covered: FR-SCAF-013. Phase: 1.

Design waits on: `spike-cloud-agents`, which says what the command can read to tell a cloud agent from a local machine and to see what is signed in. No `design.md` is written until it reports.

## Capabilities

### New Capabilities

- `assessment`: learning where the agent is before anything is created, and never writing over unrelated work.

### Modified Capabilities

- None. `scaffold` gains a refusal that this capability states.

## Impact

- `packages/create-plumbwell`: the `--assess` flag, the readers of the surroundings, and the refusal inside the scaffolding path.
- Guides affected: `packages/create-plumbwell/AGENTS.md` (layout).

## Out of scope

- Acting on the answer. The agent's guide and the concierge choose the path (`add-agent-guides-to-template`, `add-concierge`); the start line a person pastes tells the agent to run the assessment first.
- `plumbwell doctor`, which answers the same question once an app exists (`add-doctor`).
- Creating a repository for a person who has none (`add-setup-github`).

## Needs from the owner

- Nothing beyond what `spike-cloud-agents` asks for.

## Open questions

- D13 (how a person starts): answered, a line pasted into any agent. This change makes that line safe wherever it is pasted.
- D18 (which agent gets a plugin first): answered, none. The assessment names no agent in its output.
- D22: answered 7 Dec 2026 (from wave 0 research). In a cloud agent the repository comes before the scaffold and the temporary deploy; the local order is unchanged.
- D33: answered 7 Dec 2026 (from wave 0 research). A small table of variable names, plus `--cloud` and `--local`.

## From wave 0 research

Findings of 4 December 2026 to design to. `docs/research/wave-0-findings.md` has the whole list; nothing here changes a requirement.

- Report the capabilities found (a terminal to prompt in, a machine that lasts, a repository the session was opened on, which hosts answer) and derive "cloud" from them. "What is signed in" is found by trying a signed-in request, not by asking a tool for its status, which fails by design in at least one cloud environment (`docs/research/cloud-agents.md`, question 8).
- A cloud agent cannot create a repository, so the assessment's answer for "a cloud agent with none" is the main road there, not an edge.

## Needs

- Needs: `add-scaffold-command`, `spike-cloud-agents`.
- Unblocks: `verify-phase-1`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
