# Proposal: Check every skill's file before every commit

Tracked in: [mcande21/vibestack#44](https://github.com/mcande21/vibestack/issues/44)

## Why

A skill is a prompt, and the test that matters most is running it in a real agent (spec 12.2). That test costs money and waits on the owner. But much of what makes a skill fail to load or mislead costs nothing to check: a header that does not parse, a description that never says when to use it, a path or a command that does not exist, a skill the routing table forgot, a copy that has drifted from its source, a word that only one agent understands. `skills/AGENTS.md` says today that nothing is tested. The research lists these checks (`docs/research/testing-agent-runs.md`, section 6), and decision record 0012 puts them in layer 1, inside `pnpm check`.

**This change does not start until the owner accepts decision record 0012 (D49).**

## What Changes

- A new check, `pnpm skills:check`, part of `pnpm check`: every skill under `skills` and `library` is read and checked for its header, its length, what it names, its place in the routing table, and the house rules (spec 6.2, 7.1, 9.1; `docs/conventions.md`, sections 1 and 7).
- Copies of a skill in the template and in each plugin are compared with their source (`docs/conventions.md`, section 3).

Requirements covered: none; this builds the product specification's section 12.2 as decision record 0012 rules on it. Phase: 1.

## Capabilities

### New Capabilities

- `skill-checks`: what is checked about a skill's file with no agent, before every commit.

### Modified Capabilities

- None.

## Impact

- `scripts/skills/` (new: rules, their unit tests, a thin script), the root `package.json` (one script, and `check` gains it).
- Guides affected: `skills/AGENTS.md`, `library/AGENTS.md` and `plugins/AGENTS.md` ("Testing here"), `scripts/AGENTS.md` (layout), the root guide (commands table).

## Out of scope

- Whether a skill does its job in an agent: `add-agent-runs`.
- Checks that start another program, such as an agent's own validator. They are free of model cost but not of a child process, so they stay out of `pnpm check`.
- Skills from outside that are pinned by commit. They are checked by their lock file, not read.

## Needs from the owner

- Nothing beyond the ruling on decision record 0012.

## Open questions

- D49: does the owner accept decision record 0012? Default: no, and this change does not start.
- D34, answered 7 Dec 2026: pinned skills also reach a second folder as the installer writes them. This check compares Plumbwell's own copies only.

## Needs

- Needs: `add-test-harness`, `add-doctor`, `add-agent-guides-to-template`.
- Unblocks: Nothing.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
