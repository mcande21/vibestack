# Proposal: The plumbwell command and the agent contract

Tracked in: [mcande21/vibestack#12](https://github.com/mcande21/vibestack/issues/12)

## Why

A skill that describes a procedure in words is carried out a little differently by every model on every run; a command is not (spec 5.1; decision record 0003). So a generated app carries a command, `plumbwell`, and every skill calls it. Fourteen later changes add a subcommand to it. If each invents its own flags, exit codes and way of saying "a person must do something", the agent's guide cannot describe one contract and the concierge cannot render one payload (spec 5.2). The contract has to exist, once, before any of them starts.

## What Changes

- A new package, `plumbwell`, in `packages/plumbwell`, which a generated app has as a development dependency (spec 5.1). It answers `--help` and `--version` and has no other subcommand yet.
- The contract every subcommand keeps, as code the subcommands are built on (spec 5.2; `docs/conventions.md`, section 4):
  - `--json` prints one JSON document on standard output; progress goes to standard error.
  - With no terminal to prompt in, a command that needs an answer exits with a result that says so. It never waits.
  - Exit 0 done, 1 failed, 10 a person must do something.
  - The human-action payload on exit 10: `status`, `step`, `say`, `url`, `then`, `verify`.
- A registry of subcommands: one file, one line each, so that a later change adds a command by adding a line (`docs/conventions.md`, section 3).
- One function that everything printed passes through, which hides the value of any setting whose name marks it as a secret (`docs/conventions.md`, section 6).

Requirements covered: none; this builds the product specification's section 5.2, which later requirements rely on. Phase: 1.

## Capabilities

### New Capabilities

- `agent-contract`: what every `plumbwell` command promises to the agent that runs it.

### Modified Capabilities

- None.

## Impact

- New directory `packages/plumbwell` with its `package.json`, source, tests and guide.
- Guides affected: a new guide `packages/plumbwell/AGENTS.md` with its `CLAUDE.md`; the root guide's table of guides and its "State of the repository"; `scripts/guides/rules.mjs` needs no edit (it finds every folder under `packages` with a `package.json`).
- `packages/create-plumbwell` is not changed. `add-scaffold-command` decides how it shares this contract.

## Out of scope

- Every subcommand: `doctor` (`add-doctor`), `setup` (`add-setup-flow`), `check` (`add-checks`), `conventions build` (`add-conventions-build`), `secret set` (`add-secret-capture`), `ship` and `undo` (`add-ship-and-undo`).
- Publishing to npm. Nothing is published until the owner chooses a licence (D11).
- The module that runs other programs and the one that makes network requests. The first change that needs each adds it.

## Needs from the owner

- Nothing.

## Open questions

- D9 (the name of the command inside an app): answered, `plumbwell`, package and command.
- D11 (licence): deferred. Default: the package is private and unpublished.
- D12 (package manager of a generated app): answered, npm. This repository itself uses pnpm.

## Needs

- Needs: Nothing.
- Unblocks: `add-test-harness`, `add-scaffold-command`, `add-doctor`, `add-secret-capture`, `add-design-file`, `add-conventions-build`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
