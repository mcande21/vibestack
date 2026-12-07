# Proposal: Hooks for each agent, and the guard on destructive commands

Tracked in: [mcande21/vibestack#30](https://github.com/mcande21/vibestack/issues/30)

## Why

The Git hooks catch a fault at the commit. An agent's own hooks can catch it sooner, straight after the edit that made it, and can do two things Git cannot: tell the agent what is true at the start of a session, and stop a destructive command before it runs (spec 11.2; `docs/research/hooks.md`). The research found that the three agents tested first all have hooks with nearly the same events. The owner ruled on 4 December 2026 that these adapters ship by default, without asking the person which agent they use, and that the guard on destructive commands is in the first phase: it is the one rule with no full agent-neutral equivalent.

A hook belongs to one agent, and nothing Plumbwell ships may depend on a feature only one agent has (decision record 0001). So each adapter is a few lines that call the same `plumbwell` commands, and every rule it carries also holds without it.

## What Changes

- A small committed hook file for each supported agent (Claude Code, Codex and Cursor; spec 9.1), shipped in a generated app by default. Each calls `plumbwell hook <event>` and holds no rule of its own (FR-METH-010; spec 7.1, 11.2).
- The events: at the start of a session, `doctor --quick` so the agent begins from what is true (spec 5.5); after an edit, the fast checks on the changed files, as advice and not a block; when the agent is about to stop, one reminder if the checks have not run since its last edit.
- The guard: before a command that would delete data, a table, a cloud project or the repository's history, the hook stops it and the agent asks the person in plain words (spec 11.1, 11.2). Where an agent supports deny rules for known destructive commands, they ship too.
- The concierge's one sentence for the trust prompt an agent shows the first time it meets a project's hooks.

Requirements covered: FR-METH-010. Phase: 1.

Design waits on: `spike-agent-surfaces`, for each agent's hook file, events and blocking rule as they are today. `docs/research/hooks.md` holds what the documentation said on 4 December 2026; nothing in it was run.

## Capabilities

### New Capabilities

- `agent-hooks`: the adapters that make an agent's own hooks call Plumbwell's commands, and the guard on destructive commands.

### Modified Capabilities

- None.

## Impact

- `packages/plumbwell`: the agent events of `plumbwell hook`, and the list of destructive commands as data.
- `templates/default`: one hook file per supported agent, each in the place that agent reads.
- Guides affected: `packages/plumbwell/AGENTS.md` (the events and the list), `templates/AGENTS.md` (files for one agent now ship in the template; the rule that each only calls a command and that the same thing holds without it).

## Out of scope

- The Git hooks, continuous integration and the Vercel build: `add-check-runners`.
- The first lines of the generated guide that do the same job where an agent has no hooks: `add-agent-guides-to-template`.
- Agents beyond the three the product specification tests first. Any other agent still gets every rule through the guide and the Git hooks.
- Destructive SQL through `plumbwell` itself, which needs a confirmation an agent with no terminal cannot give (spec 11.2): it arrives with the first command that runs SQL.
- Keeping a changed hook file trusted across `plumbwell update` (phase 2, FR-SCAF-012).

## Needs from the owner

- A session in each supported agent to see each hook fire, shared with `spike-agent-surfaces`.

## Open questions

- D18 (which agent gets a plugin first): answered, none. These are files in the app, not a plugin.
- D4 (vendors' pieces or bundles): answered, both. The hook files do not rely on a vendor's bundle being present.
- D21: answered 7 Dec 2026 (from wave 0 research). The specification's list of agents stands; the third is checked by hand before anything is built for it.
- D36: answered 7 Dec 2026 (from wave 0 research). An adapter ships for each agent; `plumbwell hook` is safe to run twice and exits 2 to block.

## From wave 0 research

Findings of 4 December 2026 to design to. `docs/research/wave-0-findings.md` has the whole list; nothing here changes a requirement.

- `plumbwell hook` exits 2 to block and 0 otherwise, the only code all three agents treat as a block; it must be safe to run twice, since one agent also loads another's hook file; a session-start hook does not reach one agent's hosted cloud sessions; the "trust" step is three different prompts, not one sentence (`docs/research/agent-surfaces.md`, questions 2 and 6, which also holds a draft of each file).

## Needs

- Needs: `add-checks`, `spike-agent-surfaces`, `add-doctor`.
- Unblocks: `verify-phase-1`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
