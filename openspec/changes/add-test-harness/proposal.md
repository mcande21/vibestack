# Proposal: The test harness: shared pieces and the command loop

Tracked in: [mcande21/vibestack#14](https://github.com/mcande21/vibestack/issues/14)

## Why

An agent building Plumbwell can today test only pure logic (root guide, "Testing, for now"). A command that hangs with no terminal, a package that packs without its files, or a tool's answer the code misreads reaches the owner untried. The owner asked on 4 December 2026 for a testing environment and a method for quick iteration (spec 12.2). `docs/research/testing-architecture.md` is the design, and decision record 0012 puts it to the owner.

That design is eight layers and more than one session's work, so it is built as six changes. This is the first: the pieces every later layer shares, what joins `pnpm check`, and the command loop. In the research the command loop found five packaging faults out of five that the unit tests all passed.

**This change does not start until the owner accepts decision record 0012 (D49).**

## What Changes

- Shared pieces in `scripts/harness/`: the recordings and their loader, the scrub and the leak gate, the fake at the boundary, the stand-in programs, the scratch-app maker (spec 12.2; decision record 0012).
- Inside `pnpm check`: the leak gate over every recording, and the contract of `--json` output held twice, by a published shape and by stored output (spec 5.2, 12.2; D44, D45).
- The shape of `--json` output published as one versioned JSON Schema file inside the `plumbwell` package (spec 5.2; D45).
- A new command, `pnpm test:commands`: the built commands run with no terminal and a time limit, against stand-in programs, and the packed package installed in a scratch app and run by its installed name. Outside `pnpm check` (spec 12.2; D42).
- Continuous integration runs `pnpm test:commands` on Linux on every pull request (spec 12.2; D43).
- The root guide's "Testing, for now" is replaced by the accepted wording, and the guides of the directories touched name their layers and commands (decision record 0012).

Requirements covered: none; this builds the product specification's section 12.2 as decision record 0012 rules on it. Phase: 1.

## Capabilities

### New Capabilities

- `test-harness`: the layers an agent working in this repository uses to try its work, what the check before every commit may hold, the shared fixtures, and the command loop.

### Modified Capabilities

- None.

## Impact

- `scripts/harness/` (new), the root Vitest setting, the root `package.json` (one script; one development-only library, the JSON Schema checker), `packages/plumbwell` (the schema file, loop tests), `packages/create-plumbwell` (loop tests), `.github/workflows/ci.yml`, `openspec/config.yaml` (its lines on testing).
- Guides affected: the root guide ("Testing, for now" and the commands table), `scripts/AGENTS.md` (layout and testing), `packages/plumbwell/AGENTS.md` and `packages/create-plumbwell/AGENTS.md` ("Testing here", and that a test file may import `scripts/harness`).

## Out of scope

- The template in place: `add-template-loop`.
- The check of skill files: `add-skill-checks`.
- Windows and macOS, the `.cmd` twins of the stand-in programs, and the check of our flags against the real tools: `add-test-systems`.
- Anything that signs in to a real service: `add-test-sandbox`.
- Running an agent: `add-agent-runs`.
- Recordings made from a real tool. The ones here are written by hand and say so; `add-test-systems` records the signed-out answers for real.
- Tests inside a generated app for the person's own features: a convention of the template (spec 7.6).

## Needs from the owner

- Acceptance of decision record 0012 (D49). Nothing else: this change needs no account and no key.

## Open questions

- D49: does the owner accept decision record 0012? Default: no; today's rule stands and this change does not start.
- D42, answered 7 Dec 2026: tests that start a process stay out of `pnpm check`, behind their own command.
- D43, answered 7 Dec 2026: Windows on pull requests that touch `packages` or `templates`; all three systems weekly and before a release. This change does Linux; `add-test-systems` does the rest.
- D44, answered 7 Dec 2026: a JSON Schema checker may be added as a development-only library; a package linter may not.
- D45, answered 7 Dec 2026: the `--json` shape is published as one versioned JSON Schema file in the `plumbwell` package.

## Needs

- Needs: `research-test-architecture`, `add-template-app`, `add-runtime-cli`.
- Unblocks: `add-template-loop`, `add-skill-checks`, `add-test-systems`, `add-test-sandbox`, `add-agent-runs`, `verify-phase-1`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
