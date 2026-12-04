# Proposal: Where the checks run: Git hooks, continuous integration, the Vercel build

Tracked in: [mcande21/vibestack#29](https://github.com/mcande21/vibestack/issues/29)

## Why

A check that exists but is run only when an agent remembers to run it holds nothing. The checks have to run at the points every agent passes through, whichever agent it is: a commit, a push, and a deploy (spec 11.2). Git hooks are the agent-neutral point, because every agent commits through Git. Continuous integration and the Vercel build are the backstop a laptop cannot skip: an agent under pressure will try to skip a hook, and what it skipped must not reach a deploy. The owner ruled on 4 December 2026 that a failed check blocks and that the checks run in the Vercel build.

## What Changes

- Git hooks in a generated app, committed under `.plumbwell/hooks`: the fast checks before a commit, the full set with lint, type-check and the build before a push. A failure blocks and prints the fix message (FR-METH-009; spec 7.1, 11.2).
- The hooks are switched on in every clone without a step to remember, and `doctor` can tell whether they are (FR-METH-009).
- A continuous-integration file under `.github/workflows` that runs the same checks on every push and pull request (FR-METH-009; spec 7.1).
- The Vercel build runs the checks before building, so a deploy cannot carry what a commit would have refused (FR-METH-009; owner's decision, 4 December 2026).
- `plumbwell hook <event>`: the one command a hook file calls, so that which checks run at which point is decided in one place (decision record 0003).

Requirements covered: FR-METH-009. Phase: 1.

Design waits on: `spike-vercel-release`, for how the checks fit the Vercel build (what they add to a deploy, and which of them can run there without the hosted database). The Git hooks and the continuous-integration file are designed in `design.md` now.

## Capabilities

### New Capabilities

- `check-runners`: the points at which the checks run by themselves, and what happens when one fails there.

### Modified Capabilities

- None.

## Impact

- `packages/plumbwell`: the `hook` command and the table of which checks run at which event.
- `templates/default`: `.plumbwell/hooks/pre-commit` and `pre-push`, a `prepare` script in `package.json`, `.github/workflows/checks.yml`, the build step, and three lines in the root guide (run the checks before saying work is done; never skip a hook; what a blocked commit means).
- Guides affected: `packages/plumbwell/AGENTS.md` (the `hook` command), `templates/AGENTS.md` (hook files and a workflow file now ship in the template; actions pinned to a commit).

## Out of scope

- The checks themselves and their messages: `add-checks`, `add-design-checks`, `add-method-to-template`.
- Hooks for each agent, and the guard on destructive commands: `add-agent-hooks`.
- Bypassing a check: `add-owned-files`. The hooks honour a recorded bypass because the checks do.
- Merging when the checks are green: `add-ship-and-undo`. This change makes "green" mean something; that one acts on it.
- Protecting the main branch on GitHub. It is a setting of the person's repository; `add-setup-github` decides whether set-up asks for it.

## Needs from the owner

- A Vercel project connected to a throwaway GitHub repository, to see a failed check stop a deploy. Shared with `spike-vercel-release`.

## Open questions

- D12 (package manager of a generated app): answered, npm. The hooks call `npx plumbwell`, and the `prepare` script is npm's.
- The open questions of `docs/research/hooks.md` are answered (4 December 2026): block; in the Vercel build; strict.

## Needs

- Needs: `add-checks`, `spike-vercel-release`.
- Unblocks: `add-ship-and-undo`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
