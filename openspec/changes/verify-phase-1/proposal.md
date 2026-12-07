# Proposal: Walk through the first phase's exit criteria

Tracked in: [mcande21/vibestack#42](https://github.com/mcande21/vibestack/issues/42)

## Why

The first phase is finished when its exit criteria hold (spec 14), and they are stated as journeys a person completes, not as tests that pass. While testing is light they are checked by walking through them (owner's decision, 4 December 2026). Without a named piece of work for that walk, the phase ends when the last change merges, whether or not a person can get from a pasted line to a shipped change.

## What Changes

Nothing ships. This is the gate at the end of the phase.

- Walk journey 4.1 from a cloud agent and from macOS, Windows and Linux, starting with no accounts, and time it: live at a temporary address in under 5 minutes, fully set up in under 30 (spec 14).
- Walk journeys 4.2 and 4.3 for the three reference features in each supported agent, and note every command the person had to type. The reference features are the ones `research-test-agent-runs` proposes and the owner accepts.
- Search every transcript, log and commit from those runs for a secret.
- Write what happened against each exit criterion in `docs/build/phase-1-walk-through.md`: met, not met, or not tried and why.
- Open a change for each fault found, add it to the roadmap, and say whether it blocks the phase.
- Arrange the five people matching the primary persona with the owner. Their sessions are the owner's to run; this change prepares the script they follow and records the results.

Requirements covered: none. Phase: 1.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- None.

## Impact

- `docs/build/phase-1-walk-through.md` and `docs/build/roadmap.json`.
- Guides affected: None.

## Out of scope

- Fixing what the walk finds. Each fault gets its own change.
- The scheduled provisioning test and the evaluation suite (spec 12.2). They come when the owner says so.

## Needs from the owner

- New, unused accounts for the walk from zero, and the five people.
- The ruling that the phase is done.

## Open questions

- D11 (licence): deferred. The walk uses the packages from this repository, not from npm, because nothing is published until a licence is chosen.
- D21 and D48: answered 7 Dec 2026 (from wave 0 research). D21: the specification's list of agents stands; the third is checked by hand before anything is built for it. D48: the proposed reference features stand for planning; a small runner of our own; a voice judgment advises.

## From wave 0 research

Findings of 4 December 2026 to design to. `docs/research/wave-0-findings.md` has the whole list; nothing here changes a requirement.

- The reference features proposed are in `docs/research/testing-agent-runs.md`, section 8; the walk needs the ruling on the third agent.

## Needs

- Needs: `add-app-shell`, `add-assessment`, `add-temporary-deploy`, `add-method-to-template`, `add-design-checks`, `add-agent-hooks`, `add-owned-files`, `add-ship-and-undo`, `add-error-catalogue`, `add-set-up-change`, `add-library-foundation`, `add-test-harness`.
- Unblocks: Nothing.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
