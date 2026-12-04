# Proposal: Which files are Plumbwell's

Tracked in: [mcande21/vibestack#31](https://github.com/mcande21/vibestack/issues/31)

## Why

An improved rule or check must be able to reach an app that already exists without touching the person's work (spec 7.7). That is only possible if it is always clear which files are Plumbwell's and that those have not been edited: otherwise an update either overwrites something the person changed, or cannot be applied at all. The same clarity closes a quieter gap. An agent that cannot pass a check can make it pass by editing the check, the hook or the rule. Ownership that is marked and checked stops that. The owner ruled on both points on 4 December 2026, and on the one honest way round a check: the person's yes, written down.

## What Changes

- Every file or section Plumbwell owns in a generated app is marked as such: its own skills and the pinned outside skills, the base rules and the files built from them, the checks' settings, the Git hooks, the hooks for each agent, the continuous-integration file, and marked sections of the guides (spec 7.7).
- `plumbwell check owned` fails when a marked file or section was edited by hand, and says how to put it back (spec 7.7).
- A check may be bypassed only with the person's yes, given after the agent has said what is being skipped and why. The bypass is written into the open change, where the person and the next agent can see it. The secret scan and the access-rule checks cannot be bypassed (spec 7.7; owner's decision, 4 December 2026).

Requirements covered: none; this builds the product specification's section 7.7. Phase: 1.

## Capabilities

### New Capabilities

- `owned-files`: which files in a generated app are Plumbwell's, the check that they are unedited, and how a check is bypassed.

### Modified Capabilities

- None.

## Impact

- `packages/plumbwell`: the `owned` check (one line in the registry of checks), the record of what is owned, and the `--bypass` path of `plumbwell check`.
- `templates/default`: the marks, `.plumbwell/owned.json`, and the lines in the root guide on what the agent may not edit and how a bypass is asked for.
- `packages/create-plumbwell`: writes the record when it copies the template (one task, agreed with whoever is building `add-scaffold-command`).
- Guides affected: `packages/plumbwell/AGENTS.md` (the record and the bypass), `templates/AGENTS.md` (which template files are marked, and that a marked file is changed here and never in an app).

## Out of scope

- `plumbwell update`, which replaces what is marked (FR-SCAF-012, phase 2). This change makes that possible and builds none of it.
- The `doctor` line "files Plumbwell owns unedited" (spec 5.4): `add-doctor` owns the list of doctor's checks; it calls this check once both exist.
- The short path for a small fix past the "no code without an open change" check: `add-checks` and `add-workflow-layer`. It is a path the method allows, not a bypass.

## Needs from the owner

- Nothing.

## Open questions

- None of the rows in `docs/build/open-questions.md` is open for this change. The rulings on owned files and on bypass are in `docs/build/decisions.md`, 4 December 2026.

## Needs

- Needs: `add-checks`, `add-scaffold-command`.
- Unblocks: `verify-phase-1`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
