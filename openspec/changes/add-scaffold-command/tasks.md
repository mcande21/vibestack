# Tasks

## 0. Rulings of 7 December 2026

The owner ruled on the first wave of research (`docs/build/decisions.md`). Build each of these with the group it belongs to.

- [ ] 0.1 Where the assessment says cloud, scaffold only inside the repository the session was opened on (D22).

## 1. Prepare

- [ ] 1.1 Read `packages/create-plumbwell/AGENTS.md`, the contract in `openspec/changes/add-runtime-cli/design.md` as built, and the template's layout as `add-template-app` left it.
- [ ] 1.2 Decide how the contract is shared with `plumbwell` (import or copied file with a check) and record the ruling in `docs/build/decisions.md`. Correct the design.

## 2. The checks

- [ ] 2.1 `src/prerequisites.ts`: pure functions from what was found (Node version, Git present, Git identity) to a list of findings, each with its plain sentence and link.
- [ ] 2.2 `src/programs.ts`: the one module that runs other programs, with a time limit, returning failures as values.
- [ ] 2.3 Unit tests for 2.1: each finding's message, the order, and the human-action payload for a missing identity.

## 3. Scaffolding

- [ ] 3.1 Argument parsing for `[name]`, `--here`, `--no-install`, `--json`; the name check; the prompt for a name only when there is a terminal.
- [ ] 3.2 The build step that copies `templates/default` into the package, and the check that the copy is current.
- [ ] 3.3 Copy into the target, refusing a folder in use; put the app's name where the template marks it; write `.plumbwell/project.json` with the template version.
- [ ] 3.4 Install with npm and make the first commit, each step first checking whether it is already done.
- [ ] 3.5 The `ok` document and each failure code, with one plain sentence each.
- [ ] 3.6 Unit tests: argument parsing, the name check, the decision of what is left to do on a second run, every message. No test spawns a process.

## 4. Finish

- [ ] 4.1 Run the command by hand into a scratch folder, with and without a terminal, and start the app. Report what happened.
- [ ] 4.2 Update `packages/create-plumbwell/AGENTS.md`, the root guide's "State of the repository" and `README.md`, and run `pnpm guides:check`.
- [ ] 4.3 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
