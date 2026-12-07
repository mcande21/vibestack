# Tasks

Do not start before the owner has accepted decision record 0012 (D49). Groups 1 to 3 need no account. Groups 4 and 5 need the owner's sandbox accounts and keys (D46): if they are not there, stop after group 3, say so, and leave the rest unticked.

## 1. Prepare

- [ ] 1.1 Read `docs/research/testing-architecture.md`, `docs/research/testing-cloud-sandbox.md` and `scripts/AGENTS.md`.
- [ ] 1.2 Write the first part of `design.md`: the mark, the one function, the import rule, the names of the settings, the message when one is missing. Say what was checked where and when.

## 2. The safe parts, in `scripts/sandbox`

- [ ] 2.1 The decision "may this be changed" as a pure function of a resource's name, its owner and the expected owner. Unit tests, including a marked resource in the wrong account.
- [ ] 2.2 The decision "are these the sandbox's keys" as a pure function of each service's answer. Unit tests.
- [ ] 2.3 The decision "is this left over from a dead run" as a pure function of a name and the time. Unit tests.
- [ ] 2.4 The script `test:sandbox`: with a setting missing it names it in one plain sentence and exits 1.

## 3. Keeping it away from what ships

- [ ] 3.1 The rule that nothing under `packages`, `templates`, `skills`, `library` or `plugins` imports `scripts/sandbox` or names a delete call, as pure logic with unit tests, run inside `pnpm check`.
- [ ] 3.2 Update `scripts/AGENTS.md` (layout, and that nothing outside may call `scripts/sandbox`) and run `pnpm guides:check`. Measure `pnpm check` before and after.

## 4. Trials, with the owner's accounts

- [ ] 4.1 Run the eleven trials in `docs/research/testing-cloud-sandbox.md`, by hand, with the owner's yes for each create and delete. Write each result into that document in place of "not tried".
- [ ] 4.2 Write the second part of `design.md` from what was found: the waits, the six states and how each is reached, what a reset leaves behind, and whether every step works over web traffic alone.

## 5. Step trials

- [ ] 5.1 The one function that empties, pauses and deletes, calling the services, behind the decision of 2.1.
- [ ] 5.2 The check of whose keys are held, and the sweep, at the start of every run; one run at a time.
- [ ] 5.3 Bring the standing set to a named state by looking at what exists. Start with state 3, "databases migrated".
- [ ] 5.4 `pnpm test:sandbox <step>` for the first step a set-up change needs, with its result checked and what it made removed.
- [ ] 5.5 Record the signed-in answers that the recordings lack, through the scrub and the gate.

## 6. Finish

- [ ] 6.1 Update "Testing here" in `packages/plumbwell/AGENTS.md` and the root guide's commands table; run `pnpm guides:check`.
- [ ] 6.2 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran, what happened, what was tried against real services and what still waits.
