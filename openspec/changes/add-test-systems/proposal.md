# Proposal: The command loop on Windows and macOS, and a check against the real tools

Tracked in: [mcande21/vibestack#45](https://github.com/mcande21/vibestack/issues/45)

## Why

Nothing in this repository has been run on Windows or macOS. The product specification expects the faults there (section 9.3): on Windows a tool installed by npm is a `.cmd` file that cannot be started directly, and a time limit ends only the first process. And no stand-in can tell that a real tool has changed: in the research, a flag that exists gave plain text where its near twin gave JSON, and only running the real tool showed it (`docs/research/testing-command-loop.md`). Decision record 0012 makes these the wider run of layer 3 and layer 5 (spec 12.2).

**This change does not start until the owner accepts decision record 0012 (D49).**

## What Changes

- The command loop runs on Windows on pull requests that touch `packages` or `templates`, and on Linux, Windows and macOS weekly and by hand before a release (spec 9.3, 12.2; D43).
- The stand-in programs gain their Windows form, and the no-terminal helper ends the whole process tree at its time limit (spec 9.3).
- A new command, `pnpm test:tools`: installs the pinned real tools outside the repository, checks every flag in the recordings against each tool's own help, and compares their signed-out answers with the recordings. With `--record` it replaces the hand-written signed-out recordings with recorded ones, through the scrub (spec 12.2; decision record 0012).

Requirements covered: none; this builds the product specification's section 12.2 as decision record 0012 rules on it. Phase: 1.

## Capabilities

### New Capabilities

- `test-systems`: where and how often the command loop runs on each operating system, and how what we assume about the outside tools is checked against the tools themselves.

### Modified Capabilities

- None.

## Impact

- `scripts/harness/` (the Windows stand-ins, the tool check), the root `package.json` (one script), `.github/workflows/` (a matrix job and a weekly schedule).
- Guides affected: `scripts/AGENTS.md`, `packages/plumbwell/AGENTS.md` ("Testing here"), the root guide (commands table).

## Out of scope

- Signed-in answers of any tool: `add-test-sandbox`.
- The Windows path inside the product's own module that runs programs. That belongs to the change that builds the module; this change is what shows whether it works.
- A real terminal on Windows or macOS. The research found no way without a compiler at install.

## Needs from the owner

- Nothing beyond the ruling on decision record 0012. The runs use the repository's included minutes; the estimate is under two US dollars a month (`docs/research/testing-architecture.md`, section 7).

## Open questions

- D49: does the owner accept decision record 0012? Default: no, and this change does not start.
- D43, answered 7 Dec 2026: Windows on pull requests that touch `packages` or `templates`; all three systems weekly and before a release.
- D46, answered 7 Dec 2026: until the sandbox exists only signed-out answers are recorded for tests.

## Needs

- Needs: `add-test-harness`.
- Unblocks: Nothing.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
