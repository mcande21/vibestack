# Tasks

These tasks are a placeholder. `research-test-architecture` rewrites them (its task 3.4) to match the decision record the owner accepts, and splits this change if it is more than one session's work. Do not start before that.

## 0. Rulings of 7 December 2026

The owner ruled on the first wave of research (`docs/build/decisions.md`). Build each of these with the group it belongs to.

- [ ] 0.1 Tests that start a process and the template's own checks stay out of `pnpm check`, each behind its own command (D42).
- [ ] 0.2 Windows on pull requests that touch `packages` or `templates`; all three systems weekly and before a release (D43).
- [ ] 0.3 A JSON Schema checker may be added as a development-only library; no package linter (D44).
- [ ] 0.4 Publish the `--json` shape as one versioned JSON Schema file inside the `plumbwell` package (D45).
- [ ] 0.5 No sandbox work and no agent runs until the owner provides the accounts and a capped key (D46, D47).

## 1. Prepare

- [ ] 1.1 Read `docs/research/testing-architecture.md` and the accepted decision record "How Plumbwell is tested". If the owner has not ruled, stop.
- [ ] 1.2 Write `design.md`: the layers, the one command for each, where fixtures and recordings live, the time each may take, and what was checked where and when.
- [ ] 1.3 Read the guide of every directory the design touches.

## 2. The first slice

- [ ] 2.1 Build the layer the record puts first, with its one command.
- [ ] 2.2 The shared pieces that layer needs (the scratch-app maker, the fixtures), in one place.
- [ ] 2.3 Unit tests for the harness's own pure logic.
- [ ] 2.4 Measure `pnpm check` before and after, and report both times.

## 3. Keeping it safe

- [ ] 3.1 The check that nothing under `packages`, `templates`, `skills`, `library` or `plugins` imports the harness's sandbox code.
- [ ] 3.2 The refusal to touch a resource without the sandbox mark, as a pure function with unit tests.
- [ ] 3.3 The step that strips secrets and identifiers from a recording before it is saved.

## 4. Finish

- [ ] 4.1 Apply the accepted wording to the root guide's "Testing, for now" and its commands table.
- [ ] 4.2 Update the "Testing here" section of each directory guide the design names, and `scripts/AGENTS.md`, and run `pnpm guides:check`.
- [ ] 4.3 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran, what happened and how long it took.
