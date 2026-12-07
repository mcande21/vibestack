# Proposal: The guide a person's agent reads

Tracked in: [mcande21/vibestack#23](https://github.com/mcande21/vibestack/issues/23)

## Why

The person Plumbwell is for has no senior engineer to keep the work in order, and will never type a command to choose a process (spec 2, 6.2). The one file every agent reads at the start of every session is `AGENTS.md`. If a generated app's guide does not hold the rules, say where things go and send each kind of request to the right skills, the agent falls back on its own habits: code before a plan, a table with no access rules, a secret in a message. Everything else that ships to the person's agent (the workflow layer, the concierge, the checks) is reached through this file, so it comes first.

## What Changes

- `templates/default/AGENTS.md`, the guide a person's agent reads, with a one-line `CLAUDE.md` beside it that imports it (spec 7.1).
- The guide opens with the start of a session: run `plumbwell doctor --json --quick` and begin from its one next step (spec 5.5).
- The constitution: the architecture rules, the safety rules (what always needs a yes, each time, and what is never done), where things go, and when to stop and ask (FR-FLOW-001; spec 7.3, 11.1).
- The routing table: for each kind of request, the skills to load, in order, so the person never types a command to get the right process (FR-FLOW-010; spec 6.2).
- A short "where to look" list: the conventions, the decision records, the library, the directory guides (spec 7.6).
- Every line names an outcome and leaves the how to the agent's own environment; none names one agent's feature (decision records 0001 and 0011).
- Marks around the sections Plumbwell owns, so that a later update can replace them and nothing else (spec 7.7). The check on those marks is `add-owned-files`.

Requirements covered: FR-FLOW-001, FR-FLOW-010. Phase: 1.

## Capabilities

### New Capabilities

- `agent-guide`: what the generated `AGENTS.md` holds and promises to any agent that reads it.

### Modified Capabilities

- None.

## Impact

- `templates/default/AGENTS.md` and `templates/default/CLAUDE.md`.
- Guides affected: `templates/AGENTS.md` (layout: the template now has its own guide; the "two audiences" rule gains its first real case).
- The routing table names skills that later changes add (`plumb-status`, `plumb-concierge`, `plumb-ship`, the OpenSpec and Superpowers skills). Each of those changes checks its name against the table.

## Out of scope

- Installing OpenSpec and Superpowers and the rules for a change: `add-workflow-layer`.
- `docs/conventions.md` and the directory guides inside the app: `add-conventions-build` and `add-method-to-template`.
- The skills the table routes to: `add-doctor` (`plumb-status`), `add-concierge`, `add-ship-and-undo` (`plumb-ship`), `add-design-checks` (`plumb-ui`).
- Hooks that run the first line sooner: `add-agent-hooks`. The guide alone must be enough.

## Needs from the owner

- Nothing.

## Open questions

- D6 (skill prefix): answered, `plumb-`.
- D13 (how a person starts): answered, any agent; the guide may rely on nothing only one agent has.
- D18 (which agent gets a plugin first): answered, none.
- D37: answered 7 Dec 2026 (from wave 0 research). Turned off in the template, so the file is only ours.

## From wave 0 research

Findings of 4 December 2026 to design to. `docs/research/wave-0-findings.md` has the whole list; nothing here changes a requirement.

- `next dev` writes its own blocks into `AGENTS.md` in the app. The template must turn that off or the guide must carry the blocks, and the owned-files check must know which (`docs/research/testing-app-loop.md`).

## Needs

- Needs: `add-template-app`.
- Unblocks: `add-skill-checks`, `add-agent-runs`, `add-workflow-layer`, `add-conventions-build`, `add-ship-and-undo`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
