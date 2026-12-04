# Design: plumbwell setup: the frame

## Relies on

- `docs/conventions.md`, sections 2 (expected failures are values), 3 (the registry; state that can be checked is not stored), 4 (commands) and 5 (outside services). It proposes no change to them.
- Decision records 0003, 0004, 0010 and 0011.
- Product specification, sections 5.2, 5.3, 8.1 and 9.2.
- The contract of `add-runtime-cli` (results, exit codes, the payload) and the checks of `add-doctor`.

## The contract other changes rely on

**Command.** `plumbwell setup [--resume] [--yes] [--only <step>] [--json]`. `--resume` and a plain run do the same work; `--resume` exists so that a payload's `then` reads as what it is.

**A step** is a value in `src/setup/steps.ts`, one line each, in the order of the product specification's section 8.1:

```ts
export interface SetupStep {
  id: string; // snake_case, also the payload's "step": "supabase_login"
  label: string; // plain words for the plan and for progress
  changesOutside: boolean; // true: listed in the plan and held back without --yes
  isDone(context: SetupContext): Promise<boolean>; // a live check, shared with doctor where one exists
  run(context: SetupContext): Promise<StepResult>; // "done", a human-action payload, or a failure
}
```

A later change adds a step by adding a line. A step never prints, never reads a state file itself and never decides the exit code.

**The frame's loop.** For each step: `isDone`; if not, and it changes something outside and `--yes` is absent, add it to the plan and go on collecting; otherwise `run`. The first payload or failure ends the run. With no `--yes`, the result is the plan and exit 0.

**Result with `--json`.**

| `status` | Exit | Keys |
|---|---|---|
| `ok` | 0 | `steps`: each `{ id, state }` where state is `done`, `skipped` or `planned` |
| `human_action_required` | 10 | the payload of spec 5.2, with `then: "plumbwell setup --resume"` and `verify: "plumbwell doctor --only <check>"` |
| `failed` | 1 | `step`, `code`, `say` |

**State files in a generated app.**

- `.plumbwell/project.json`, committed: `template_version`, `region`, and one object for each service that the service's step fills with non-secret identity. Each step's change names its own keys.
- `.plumbwell/local.json`, ignored by Git: `setup.stopped_at` (a step id) and `setup.environment` (`cloud` or `local`, as assessed). A hint for the first message only; the live checks decide.

**Where the agent is.** `SetupContext.environment` is `cloud` or `local`. How it is told apart is the spike's answer; steps read only this value, and shipped wording never names one agent (decision record 0011).

## Choices

- **A step's "done" check is the `doctor` check of the same id** where one exists, imported, not written twice.
- **No rollback.** A failed run leaves what was made. Every step can be run again, and nothing here deletes.
- **The plan is collected, not asked step by step,** so that an agent can show the person one list and run once with `--yes`.

## Run on

Linux. The frame does not differ by operating system. The cloud form of a step can only be checked in the owner's cloud sessions, by the spike and by each service step's change.

## Tests deferred

- The scheduled provisioning test (spec 12.2). The frame's loop is pure and is unit-tested with stand-in steps.
