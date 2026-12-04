# Proposal: Decision records and directory guides in a generated app

Tracked in: [mcande21/vibestack#26](https://github.com/mcande21/vibestack/issues/26)

## Why

Two things keep a codebase in order after its first week: knowing why it is built the way it is, and knowing what each folder is for before working in it. A person building with an agent has neither unless the app carries them (spec 7.6). Without decision records, the next session's agent undoes a choice it does not know was made on purpose. Without a guide in each working directory, rules that apply in one folder have to be read by every session everywhere, or are not read at all. This repository already works this way, with a check that holds it; a generated app gets the same from its first day (owner's decision, 4 December 2026, settling D19).

## What Changes

- A generated app arrives with `docs/decisions/`: a format, a list, and its first four records written in plain paragraphs: why this stack, why the browser reaches data only through the server, why changes go through OpenSpec, why two databases from the first day (FR-METH-002; spec 7.6).
- The app's guide tells the agent to read the list before planning and to add a record when a change makes a choice that is costly to reverse (FR-METH-002).
- Every working directory in a generated app has a guide from the first day: what the directory is for, its layout, its conventions, how to test there (FR-METH-003; spec 7.6).
- `plumbwell guides check` fails when a working directory has no guide, a guide lacks a section, or a guide names a path or a skill that does not exist (FR-METH-003).

Requirements covered: FR-METH-002, FR-METH-003. Phase: 1.

## Capabilities

### New Capabilities

- `decision-records`: the records a generated app starts with, their format, and when the agent adds one.
- `directory-guides`: a guide in every working directory of a generated app, and the check that holds it.

### Modified Capabilities

- None.

## Impact

- `packages/plumbwell`: a `guides check` subcommand, one line in the registry. Its rules start from `scripts/guides/rules.mjs` in this repository.
- `templates/default`: `docs/decisions/` with a list and four records; an `AGENTS.md` in each working directory with its marked "Conventions" section; the lines in the root guide about records and guides.
- Guides affected: `packages/plumbwell/AGENTS.md` (a new command), `templates/AGENTS.md` (the template now holds guides and records written for the person's agent, and how they are tested), `scripts/AGENTS.md` (the guides check here and the one that ships share their rules: say which is the source).

## Out of scope

- The "Conventions" section inside each guide: written by `plumbwell conventions build` (`add-conventions-build`).
- Running `guides check` before a commit and in continuous integration: `add-check-runners`. Its fix messages follow the form `add-checks` sets.
- Marking guides' sections as Plumbwell's: `add-owned-files`.
- A `CLAUDE.md` beside each directory guide in a generated app. Whether any agent needs one in every directory is a finding of `spike-agent-surfaces`; the root one is built by `add-agent-guides-to-template`.

## Needs from the owner

- Nothing. The owner reads the four records as part of accepting the change: they are the app's first explanation of itself to a person.

## Open questions

- D19 (guides and the guides check from the first day): answered, yes.
- D7 (two databases from the first day): answered; it is the subject of the fourth record.
- D3 and D20 (data access): answered; the subject of the second record.

## Needs

- Needs: `add-conventions-build`.
- Unblocks: `verify-phase-1`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
