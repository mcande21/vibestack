# Proposal: DESIGN.md and the theme made from it

Tracked in: [mcande21/vibestack#20](https://github.com/mcande21/vibestack/issues/20)

## Why

An agent with no stated look invents one on every page, and the app drifts into the sameness people now recognise as machine-made (spec 7.5; `docs/research/frontend-design-tools.md`). One file that states the app's look, which the stylesheet is generated from and the agent reads, gives a single source. A person who is not a designer can still choose it by answering a few plain questions.

## What Changes

- A generated app has `DESIGN.md` at its root in Google's DESIGN.md format: colours, type, radius and spacing as tokens, and a few sentences on why (FR-UI-002; spec 7.2, 7.5).
- The stylesheet's theme tokens are generated from `DESIGN.md` by a `plumbwell` command, for light and for dark. The generated part is marked and never edited by hand (FR-UI-002; conventions, section 3).
- A command that writes `DESIGN.md` from three or four plain answers: the app's name, who it is for, the tone, a colour. With no answers it writes a neutral look, and nothing else waits on it (FR-UI-003).
- The questions themselves are asked by the concierge; this change supplies the command it calls and the wording of the questions.

Requirements covered: FR-UI-002, FR-UI-003. Phase: 1.

## Capabilities

### New Capabilities

- `design-file`: the one file that states an app's look, and the theme generated from it.

### Modified Capabilities

- None.

## Impact

- `templates/default`: `DESIGN.md` and the generated part of the stylesheet.
- `packages/plumbwell`: two subcommands, added as lines in the registry.
- Guides affected: `templates/AGENTS.md` (the layout gains `DESIGN.md` and a generated file) and `packages/plumbwell/AGENTS.md` (new commands).

## Out of scope

- Linting `DESIGN.md` and checking contrast as a check that blocks: `add-design-checks`.
- The style page that shows the tokens: `add-app-shell`.
- The `plumb-ui` skill: `add-design-checks`.
- The concierge asking the questions during set-up: `add-concierge` and `add-set-up-change` call the command made here.

## Needs from the owner

- Nothing.

## Open questions

- D14 (what the skeleton contains): answered; `DESIGN.md` and the generated theme are in it.
- None of the other rows affects this change.

## Needs

- Needs: `add-template-app`, `add-runtime-cli`.
- Unblocks: `add-app-shell`, `add-design-checks`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
