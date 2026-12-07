# Tasks

Do not start before the owner has accepted decision record 0012 (D49 in `docs/build/open-questions.md`).

## 1. Prepare

- [ ] 1.1 Confirm decision record 0012 is marked accepted; if not, stop. Read `docs/research/testing-architecture.md`, this change's design, and the guides of `scripts`, `packages/plumbwell` and `packages/create-plumbwell`.
- [ ] 1.2 Run `OPENSPEC_TELEMETRY=0 pnpm check` three times and note the times.

## 2. Shared pieces, in `scripts/harness`

- [ ] 2.1 The recording format, `loadRecording` and `answerFrom`, with hand-written recordings of the three signed-out answers, marked as hand-written. Unit tests for the shape check and the matching of arguments.
- [ ] 2.2 `scrub` and `findLeaks` as pure functions, `keyShaped()` in one place (the helper in `packages/plumbwell/test/helpers.ts` calls it), and the gate: a unit test that reads every recording and fails on a leak. Unit tests with values built from parts at run time.
- [ ] 2.3 `fakeEdge`: answers from a recording, throws on a prompt and on a web request the test did not supply. Unit tests.
- [ ] 2.4 `makeScratchApp`: the copy with its filter, `empty`, `git` and `linkModules`, always outside the repository, with a function that removes it. Unit tests for the filter and the choice of folder.

## 3. The contract of `--json` output

- [ ] 3.1 Write `packages/plumbwell/schema/result-v1.schema.json` from the product specification's section 5.2 and the package's own result types, and add it to the package's `files` (D45).
- [ ] 3.2 Add the JSON Schema checker as a development-only library at the root, at an exact version, after checking its current documentation (D44). Unit tests: every result the command can produce fits the shape, each status goes with its exit code, and the example read from the product specification fits.
- [ ] 3.3 Stored output for the `--help` text of both commands, compared on every run.

## 4. The command loop

- [ ] 4.1 Split the root Vitest setting into the projects `unit` and `commands`; add the script `test:commands` (build, the `commands` project, the packed-package trial). Check that `pnpm test` runs no loop test.
- [ ] 4.2 The stand-in program for `supabase`, `vercel` and `gh`: answers from the recording, logs each call, exits 97 with none.
- [ ] 4.3 `runWithNoTerminal`, and loop tests for both built commands in both modes, asserting no time-out, an exit code of 0, 1 or 10, and one JSON document with `--json`. One test that proves a hang is caught.
- [ ] 4.4 The packed-package trial for both packages: pack, install the packed file with npm into an empty scratch app, run by the installed name with no terminal.
- [ ] 4.5 When a step of `pnpm test:commands` cannot run (no build, no npm), it names the step in one plain sentence and exits 1.

## 5. Finish

- [ ] 5.1 Add `pnpm test:commands` to continuous integration as its own step on Linux, on every pull request.
- [ ] 5.2 Replace the root guide's "Testing, for now" with the accepted wording (`docs/research/testing-architecture.md`, section 9), add the command to its table, and bring the lines on testing in `openspec/config.yaml` and the comment in the Vitest setting into line.
- [ ] 5.3 Update `scripts/AGENTS.md` (layout, testing) and "Testing here" in both package guides, record in `docs/build/decisions.md` that a test file may import `scripts/harness`, and run `pnpm guides:check`.
- [ ] 5.4 Run `OPENSPEC_TELEMETRY=0 pnpm check` three times and `pnpm test:commands` three times; report what ran, what happened, and the times before and after.
