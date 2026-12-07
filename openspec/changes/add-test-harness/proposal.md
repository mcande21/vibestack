# Proposal: The test harness for building Plumbwell

Tracked in: [mcande21/vibestack#14](https://github.com/mcande21/vibestack/issues/14)

## Why

An agent building Plumbwell can today test only pure logic (root guide, "Testing, for now"). The commands' real work, the template app, set-up against real services and what an agent does with the shipped words cannot be tried quickly, so faults reach the owner. The owner asked on 4 December 2026 for research into a testing environment and a method for quick iteration; five research items answer that, and `research-test-architecture` ends in a decision record for the owner. This change builds what that record says.

**This proposal is a placeholder until then.** Its requirements are only what is already ruled; its tasks are rewritten by `research-test-architecture` (its task 3.4), which may also split it.

## What Changes

- The layers of test the accepted decision record names, each with one command, built in the order it gives (spec 12.2; owner's request, 4 December 2026).
- `pnpm check` stays fast, well under a minute, and holds no test that needs the network, an account, a child process or a browser (root guide, "Testing, for now").
- Whatever the harness needs to make, empty or delete in a sandbox lives where no shipped package can reach it (root guide, "Rules that do not bend").
- Every directory guide's "Testing here" names the layer and the command for that directory.

Requirements covered: none; this builds the product specification's section 12.2 as the owner rules on it. Phase: 1.

Design waits on: `research-test-architecture` and the owner's ruling on the record it drafts. No `design.md` is written until then, and this change does not start without that ruling.

## Capabilities

### New Capabilities

- `test-harness`: how an agent working in this repository tries its work quickly, layer by layer.

### Modified Capabilities

- None.

## Impact

- `scripts` and `packages`, as the research decides; possibly continuous-integration files.
- Guides affected: the root guide ("Testing, for now" and the commands table) and the "Testing here" section of every directory guide, once the owner accepts the record; `scripts/AGENTS.md` for any new script.

## Out of scope

- The research itself (the five `research-test-` items).
- Tests inside a generated app for the person's own features: a convention of the template (spec 7.6).
- The walk through the exit criteria (`verify-phase-1`).
- The usability sessions with people (spec 12.2), which are the owner's.

## Needs from the owner

- The ruling on the decision record "How Plumbwell is tested".
- Whatever sandbox accounts and spending limits that record calls for.

## Open questions

- The question `research-test-architecture` adds to `docs/build/open-questions.md`: how Plumbwell is tested. Default until answered: as the root guide says today, and this change waits.
- D42 to D46: answered 7 Dec 2026 (from wave 0 research). D42: tests that start a process and the template's own checks stay out of `pnpm check`, each behind its own command. D43: Windows on pull requests that touch `packages` or `templates`; all three systems weekly and before a release. D44: a JSON Schema checker may be added for the harness; a package linter may not. D45: the `--json` shape is published as one versioned JSON Schema file in the `plumbwell` package. D46: the owner makes the sandbox accounts when ready; free plans; no shared project and no scheduled run yet.

## From wave 0 research

Findings of 4 December 2026 to design to. `docs/research/wave-0-findings.md` has the whole list; nothing here changes a requirement.

- When its tasks are rewritten: the two no-terminal cases (input closed, input open and silent) asserting the exit code is 0, 1 or 10; the packed package run by its installed name; a gate over recordings for anything key-shaped; the Windows twins of the stand-in programs (`docs/research/testing-command-loop.md`). Sandbox code can live in `scripts/sandbox/`, held by an import check (`docs/research/testing-cloud-sandbox.md`).

## Needs

- Needs: `research-test-architecture`, `add-template-app`, `add-runtime-cli`.
- Unblocks: `verify-phase-1`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
