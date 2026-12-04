# Proposal: The catalogue of rules

Tracked in: [mcande21/vibestack#13](https://github.com/mcande21/vibestack/issues/13)

## Why

A person building with an agent has no senior engineer to keep the work in order, so a generated app carries its conventions in files the agent reads every session (spec 7.6). Written as one long document they would be too long to be followed and impossible to grow: a library entry could not add a rule, and a check could not name the rule it holds. The research (`docs/research/conventions-catalogue.md`) found a proven shape, one rule per file, and the owner accepted it with the base set of 47 rules on 4 December 2026. Nothing downstream (the build command, the checks, the hooks) can start until the rule files and their format exist.

## What Changes

- A new working directory in this repository, `conventions`, holding one file per rule. It is the one source; a generated app receives copies (conventions, section 3; spec 7.6).
- The rule-file format, as the research sets it: `id`, `title`, `summary`, `tier` (`always`, `directory` or `on-demand`), `scope`, `impact`, `source`, `checked`, `check`, `fix`, `record` and `added_by`, then a body with why, an incorrect example, a correct one and how to verify (spec 7.6).
- A validation of the catalogue, run by `pnpm check` in this repository: every file has the fields, ids are unique and carry their area's prefix, a `directory` rule names a scope, a rule with a check has a fix, and the always tier holds at most 25 rules (spec 7.6).
- The base set: the 23 always-read rules and the 24 directory rules of the research, covering every area the product specification lists for a generated app's conventions (FR-METH-001; spec 7.6).

Requirements covered: FR-METH-001. Phase: 1.

## Capabilities

### New Capabilities

- `conventions-catalogue`: the rule files a generated app's conventions are built from, their format, and the base set.

### Modified Capabilities

- None.

## Impact

- New directory `conventions` with its rule files; a new script under `scripts` that validates it, with unit tests, and a `conventions:check` script added to `pnpm check`.
- Guides affected: a new guide `conventions/AGENTS.md` with its `CLAUDE.md`; the root guide's table of guides and its "State of the repository"; `scripts/AGENTS.md` (a new script and check); `scripts/guides/rules.mjs` (the fixed list of working directories gains `conventions`).

## Out of scope

- Assembling the rules into an app's `docs/conventions.md` and its guides: `add-conventions-build`. FR-METH-001's "every guide in the app sends the agent to it" is checked there and in `add-method-to-template`; this change supplies the rules the document is made of.
- The checks the rules name: `add-checks`. Here a rule only names its check and its fix.
- Rules a library entry brings (FR-METH-006, phase 2), and the rules the research leaves to library entries (a policy test per table and the rest).
- The design rules of `plumb-ui` and Impeccable: `add-design-checks`.

## Needs from the owner

- Nothing. The base set and the six questions behind it were answered on 4 December 2026.

## Open questions

- D3 and D20 (the data layer; the browser and the database): answered. The `bff-` and `key-` rules are written to that answer and decision record 0007.
- D12 (package manager of a generated app): answered, npm. `dep-exact-and-needed` says so.
- D19 (directory guides from the first day): answered, yes. The `scope` of a directory rule is the guide that receives it.

## Needs

- Needs: Nothing.
- Unblocks: `add-conventions-build`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
