# Tasks

Do not start before the owner has accepted decision record 0012 (D49).

## 1. Prepare

- [ ] 1.1 Read `docs/research/testing-architecture.md`, this design, `templates/AGENTS.md` and `scripts/AGENTS.md`. Read in the template which script runs the access-rule tests.
- [ ] 1.2 Time the five steps by hand in place, once, and note them.

## 2. The loop

- [ ] 2.1 Move the steps and the list of removed settings to `scripts/template/rules.mjs`; `scripts/template/check.mjs` reads them. Unit tests for the rules.
- [ ] 2.2 The decision "needs an install" as a pure function of what exists and their dates. Unit tests.
- [ ] 2.3 `scripts/template/loop.mjs` and the script `test:template`: install when needed, run the steps in place, print each time, stop at the first failure with one plain sentence.
- [ ] 2.4 `--only` and `--install`, with a plain message for a step name that does not exist.
- [ ] 2.5 Check that a run leaves `git status` clean; add to the template's ignore file whatever it does not yet cover.
- [ ] 2.6 `makeScratchApp`: link to the in-place `node_modules`, and refuse the link when a test asks for a copy it may write to. Unit test for the refusal.

## 3. Finish

- [ ] 3.1 Continuous integration: run `pnpm template:check` on pull requests that change `templates` or `packages/create-plumbwell`.
- [ ] 3.2 Update "Testing here" in `templates/AGENTS.md`, the layout in `scripts/AGENTS.md` and the root guide's commands table; run `pnpm guides:check`.
- [ ] 3.3 Run `OPENSPEC_TELEMETRY=0 pnpm check` and `pnpm test:template`; report what ran, what happened and the times.
