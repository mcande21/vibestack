# Proposal: create-plumbwell makes a running app

Tracked in: [mcande21/vibestack#15](https://github.com/mcande21/vibestack/issues/15)

## Why

A person's journey starts with one pasted line that runs `npx create-plumbwell` (spec 4.1, step 3; spec 5.1). Today that command only answers `--help` and `--version`. Until it copies the template, installs and makes the first commit, there is no app for any later step to work on, and nothing in the journey can be walked.

## What Changes

- `npx create-plumbwell <name>` produces a running app with one command: it copies `templates/default`, installs with npm, and makes the first commit. A person is asked questions; an agent passes flags and is asked nothing (FR-SCAF-001; spec 4.1, 5.1).
- Before it copies anything it checks what the machine needs (the Node version, Git, a Git identity) and, for each thing missing, says in one plain sentence how to fix it, with the install link (FR-SCAF-002; spec 6.1).
- The command keeps the agent contract: `--json`, the three exit codes, the human-action payload, no waiting with no terminal (spec 5.2).
- It refuses to write into a folder that is not empty.
- When it finishes it names the next step: `plumbwell setup` inside the new app (spec 5.1).

Requirements covered: FR-SCAF-001, FR-SCAF-002. Phase: 1.

## Capabilities

### New Capabilities

- `scaffold`: turning the template into a person's running app with one command.

### Modified Capabilities

- None.

## Impact

- `packages/create-plumbwell`: new modules for the checks, the copy, the install and the first commit, and the one module that runs other programs. How the template travels inside the package is settled in the design.
- Guides affected: `packages/create-plumbwell/AGENTS.md` (layout, what it may import, the copied template); the root guide's "State of the repository".

## Out of scope

- The assessment of where the agent is (`add-assessment`), and so the choice of where to scaffold. This change scaffolds where it is told.
- The temporary deploy (`add-temporary-deploy`) and the questions about the look (`add-design-file`).
- Installing the pinned skills and OpenSpec into the app (`add-workflow-layer`).
- Publishing to npm (D11). Until then the command is run from this repository.

## Needs from the owner

- Nothing.

## Open questions

- D11 (licence): deferred. Default: nothing is published; the walk-throughs run the command from this repository.
- D12 (package manager of a generated app): answered, npm.
- D13 (how a person starts): answered, a line pasted into any agent runs `npx create-plumbwell`.
- D22: answered 7 Dec 2026 (from wave 0 research). In a cloud agent the repository comes before the scaffold and the temporary deploy; the local order is unchanged.

## From wave 0 research

Findings of 4 December 2026 to design to. `docs/research/wave-0-findings.md` has the whole list; nothing here changes a requirement.

- The template must be copied inside the package folder and named in `files` before packing; a trial run of the packed package is the check for it. The present "not implemented yet" message names a path that does not exist and must not be copied (`docs/research/testing-command-loop.md`).
- The module that runs other programs needs a Windows path for `.cmd` files, and every prompt sits behind the check for a terminal.

## Needs

- Needs: `add-template-app`, `add-runtime-cli`.
- Unblocks: `add-assessment`, `add-temporary-deploy`, `add-owned-files`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
