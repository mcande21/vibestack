# Tasks

Do not start before the owner has accepted decision record 0012 (D49).

## 1. Prepare

- [ ] 1.1 Read `docs/research/testing-architecture.md`, this design, `docs/research/testing-command-loop.md` section 6, and `scripts/AGENTS.md`.
- [ ] 1.2 Check against current documentation, and note the date: GitHub's runner names and prices, how a workflow is started by path and by schedule, and Node's rules for starting a `.cmd` file.

## 2. The same loop on every system

- [ ] 2.1 The `.cmd` forms of the stand-in programs, and the choice between forms by system as a pure function. Unit tests.
- [ ] 2.2 End the whole process tree at the time limit, on each system. Unit tests for the choice of method; a loop test that leaves no process behind.
- [ ] 2.3 Replace anything in the harness that assumes a path separator or a link that Windows lacks (the linked `node_modules` becomes a junction there).

## 3. Continuous integration

- [ ] 3.1 The matrix job: Windows on pull requests that change `packages` or `templates`.
- [ ] 3.2 `weekly.yml`: Linux, Windows and macOS on a schedule and by hand, each running `pnpm test:commands`.
- [ ] 3.3 Read the first runs: fix what fails, note each job's billed minutes, and decide whether the fresh-copy check joins the weekly run. Write what was found into this design.

## 4. The tool check

- [ ] 4.1 `scripts/harness/tools.json` and the install outside the repository. Unit tests for the folder name and the "already installed" decision.
- [ ] 4.2 Read every flag from the recordings and look for each in the tool's help, as a pure function over help text. Unit tests, with a made-up flag reported as missing.
- [ ] 4.3 Run the signed-out calls for real and compare exit code and shape with the recordings; the script `test:tools`.
- [ ] 4.4 `--record`: write through the scrub, mark as recorded, refuse when the gate still finds something. Replace the hand-written signed-out recordings.
- [ ] 4.5 Add `pnpm test:tools` to the weekly workflow.

## 5. Finish

- [ ] 5.1 Update `scripts/AGENTS.md`, "Testing here" in `packages/plumbwell/AGENTS.md` and the root guide's commands table; run `pnpm guides:check`.
- [ ] 5.2 Run `OPENSPEC_TELEMETRY=0 pnpm check`, `pnpm test:commands` and `pnpm test:tools`; report what ran on which system, what happened and the times.
