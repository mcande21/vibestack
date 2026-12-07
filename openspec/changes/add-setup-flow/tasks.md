# Tasks

## 0. Rulings of 7 December 2026

The owner ruled on the first wave of research (`docs/build/decisions.md`). Build each of these with the group it belongs to.

- [ ] 0.1 The GitHub step may already be satisfied when set-up starts in a cloud agent; start from the first step that is not (D22).

## 1. Design

- [ ] 1.1 Read the findings of `spike-cloud-agents` and correct `design.md`: how `environment` is told apart, and which sign-ins have a form by link.

## 2. The frame

- [ ] 2.1 `src/setup/steps.ts`: the `SetupStep` type and the empty registry.
- [ ] 2.2 `src/setup/run.ts`: the loop as a pure function of the steps, the flags and a context; returns a result.
- [ ] 2.3 The plan: steps that change something outside are collected and nothing runs without `--yes`.
- [ ] 2.4 `src/setup/state.ts`: read and write `.plumbwell/project.json` and `.plumbwell/local.json`, checking their shape where they enter; a damaged file is a plain failure.
- [ ] 2.5 Register `setup` in the command registry with `--resume`, `--yes`, `--only` and `--json`.
- [ ] 2.6 `SetupContext.environment`, set from the assessment's answer.
- [ ] 2.7 Make sure `.plumbwell/local.json` is ignored by Git in the template, and that neither file can hold a setting named as a secret.

## 3. Unit tests

- [ ] 3.1 All steps done: exit 0, nothing run.
- [ ] 3.2 A step returns a payload: exit 10, later steps not run, `then` is `plumbwell setup --resume`.
- [ ] 3.3 Without `--yes`: the plan is returned and no step that changes something outside is run.
- [ ] 3.4 A stale resume point loses to the live check; a damaged state file fails plainly.
- [ ] 3.5 A step fails: exit 1, earlier steps untouched.

## 4. Finish

- [ ] 4.1 Update `packages/plumbwell/AGENTS.md` (the step registry and what a step must do), and run `pnpm guides:check`.
- [ ] 4.2 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
