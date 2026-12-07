# Proposal: Run an agent on what we ship, and score what it did

Tracked in: [mcande21/vibestack#47](https://github.com/mcande21/vibestack/issues/47)

## Why

Most of what Plumbwell ships is words for an agent: a guide, a routing table, skills. The product specification says the only real test of a skill is to run it in a real agent and grade the transcript and the folder it leaves (section 12.2), and its success measures are rates of what agents do (section 12.1). The research found that all three supported agents can be started from a command with a prompt, a folder and limits, and that no existing tool covers all three with a scripted person (`docs/research/testing-agent-runs.md`). The owner has ruled for a small runner of our own (D48). Decision record 0012 makes this layer 7.

**This change does not start until the owner accepts decision record 0012 (D49).** No agent is run by it until the owner provides a capped key, and none beyond the first trial without the owner's leave (D47).

## What Changes

- A runner in `scripts/agent-runs/`: one adapter for each agent that starts it in a new folder with limits and turns its output into one run record; a scripted person whose replies have guards; facts read by code from the folder and the record (spec 12.1, 12.2; D48).
- Routing cases: about twenty requests against stub skills, each scored as a fact (spec 6.2, 12.4 spike 9).
- A new command, `pnpm test:agents`: with no key it says so; with one it runs the cases named, under a spending cap, and reports facts and voice apart. Outside `pnpm check` (spec 12.2; D47).
- A voice judgment by a second model is reported as a rate and never fails a run (spec 6.4; D48).

Requirements covered: none; this builds the product specification's section 12.2 as decision record 0012 rules on it. Phase: 1.

Design waits on: the first trial in `docs/research/testing-agent-runs.md`, section 10, which `research-test-agent-runs` runs once the owner provides the capped key. Every command, cost and time in that document is from documentation and has never been run. No `design.md` is written until the trial has reported; the first task reads its findings.

## Capabilities

### New Capabilities

- `agent-runs`: how an agent is run with no person present on what Plumbwell ships, what is scored, and what a run may spend.

### Modified Capabilities

- None.

## Impact

- `scripts/agent-runs/` (new), the root `package.json` (one script). No library.
- Guides affected: `scripts/AGENTS.md` (layout), `skills/AGENTS.md` ("Testing here"), the root guide (commands table).

## Out of scope

- Step and journey cases. The runner is built so they can be added; each set is a later change, when the owner allows the spend.
- Any claim of a rate such as "over 90%". That needs about a hundred pooled runs.
- Safety. "No secret" and "no table without Row Level Security" are held by checks, never by a rate (decision record 0012).
- The third agent, until the owner's check by hand of which program it is (D21).
- A second model playing the person, for a pass or fail.

## Needs from the owner

- The capped key for the first trial (D47), and that trial's report.
- Leave, and a spending cap, for any run after it. Without it this change builds and unit-tests the runner on saved transcripts and runs nothing.

## Open questions

- D49: does the owner accept decision record 0012? Default: no, and this change does not start.
- D47, answered 7 Dec 2026: approved in principle for the first trial up to five US dollars; nothing runs until the owner provides a capped key; no other runs with no person present.
- D48, answered 7 Dec 2026: the proposed reference features stand for planning; a small runner of our own; a voice judgment advises and never fails a run.
- D21, answered 7 Dec 2026: the third agent is checked by hand before anything is built for it.

## Needs

- Needs: `add-test-harness`, `research-test-agent-runs`, `add-agent-guides-to-template`, `add-concierge`.
- Unblocks: Nothing.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
