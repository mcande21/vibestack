# Proposal: plumbwell conventions build

Tracked in: [mcande21/vibestack#25](https://github.com/mcande21/vibestack/issues/25)

## Why

The catalogue holds one rule per file, but an agent does not read forty-seven files at the start of a session. It reads a short index, and the guide of the directory it is working in (spec 7.6). Someone has to assemble those from the rule files the same way every time, and notice when a rule changed and the assembled files did not. If that is done by hand, or by an agent following prose, the index drifts from the rules and grows past the size at which it is followed.

## What Changes

- `plumbwell conventions build`: reads an app's rule files and writes, the same way every time, the index in `docs/conventions.md` (the always tier), the "Conventions" section of each directory guide (the directory tier) and the full bodies into the conventions skill's `references` folder (FR-METH-007; spec 7.6).
- `plumbwell conventions build --check`: writes nothing and fails when any of those files differs from what the build would write, when the always tier holds more than 25 rules, when the root guide is 200 lines or more, or when a directory guide is 150 lines or more (FR-METH-007; spec 7.6).
- The written files and sections are marked as generated and are never edited by hand (spec 7.6, 7.7).
- The template receives the base set and its built files, so a new app arrives with its conventions in place.

Requirements covered: FR-METH-007. Phase: 1.

## Capabilities

### New Capabilities

- `conventions-build`: assembling an app's rule set from rule files, and failing when it is stale or over budget.

### Modified Capabilities

- None.

## Impact

- `packages/plumbwell`: a `conventions build` subcommand, one line in the registry.
- `templates/default`: the copied base rules, `docs/conventions.md`, the conventions skill with its `references`, and the marked section of the root guide and of each directory guide that exists by then.
- A script of the `plumbwell` package that copies `conventions/base` into the template, and a unit test there that fails when the copies or the built files are out of step (conventions, section 3).
- Guides affected: `packages/plumbwell/AGENTS.md` (a new command and what it may read), `templates/AGENTS.md` (generated files in the template and how they are refreshed), `conventions/AGENTS.md` (how a rule reaches an app).

## Out of scope

- The rule files and their format: `add-conventions-catalogue`.
- Creating a guide in every working directory, and `plumbwell guides check`: `add-method-to-template`. This change writes the "Conventions" section into guides that exist and reports a scope with no guide. So that the base set can be built at all, it adds a short guide (a heading, a sentence and the marked section) in the eight directories the base rules are scoped to; the rest of each guide is that change's.
- Running the stale check from hooks: `add-check-runners`. Listing it among the `plumbwell check` subcommands: `add-checks`.
- Rebuilding when a library entry is added or removed (FR-METH-006, phase 2). The build already reads rule files by `added_by`, so that change adds no new format.

## Needs from the owner

- Nothing.

## Open questions

- D6 (skill prefix): answered, `plumb-`. The research's example path names the skill `plumbwell-conventions`; this change uses `plumb-conventions`, to the rule.
- D19 (directory guides from the first day): answered, yes.

## Needs

- Needs: `add-conventions-catalogue`, `add-runtime-cli`, `add-agent-guides-to-template`.
- Unblocks: `add-method-to-template`, `add-checks`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
