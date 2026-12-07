# Tasks

## 0. Rulings of 7 December 2026

The owner ruled on the first wave of research (`docs/build/decisions.md`). Build each of these with the group it belongs to.

- [x] 0.1 Where the assessment says cloud, scaffold only inside the repository the session was opened on (D22).

## 1. Prepare

- [x] 1.1 Read `packages/create-plumbwell/AGENTS.md`, the contract in `openspec/changes/add-runtime-cli/design.md` as built, and the template's layout as `add-template-app` left it.
- [ ] 1.2 Decide how the contract is shared with `plumbwell` (import or copied file with a check) and record the ruling in `docs/build/decisions.md`. Correct the design. (Decided: a copied file with a check; the design is corrected. The row for `docs/build/decisions.md` is not written yet: that file was another session's to edit while this was built.)

## 2. The checks

- [x] 2.1 `src/prerequisites.ts`: pure functions from what was found (Node version, Git present, Git identity) to a list of findings, each with its plain sentence and link.
- [x] 2.2 `src/programs.ts`: the one module that runs other programs, with a time limit, returning failures as values.
- [x] 2.3 Unit tests for 2.1: each finding's message, the order, and the human-action payload for a missing identity.

## 3. Scaffolding

- [x] 3.1 Argument parsing for `[name]`, `--here`, `--no-install`, `--json`; the name check; the prompt for a name only when there is a terminal.
- [x] 3.2 The build step that copies `templates/default` into the package, and the check that the copy is current.
- [x] 3.3 Copy into the target, refusing a folder in use; put the app's name where the template marks it; write `.plumbwell/project.json` with the template version.
- [x] 3.4 Install with npm and make the first commit, each step first checking whether it is already done.
- [x] 3.5 The `ok` document and each failure code, with one plain sentence each.
- [x] 3.6 Unit tests: argument parsing, the name check, the decision of what is left to do on a second run, every message. No test spawns a process.

## 4. Finish

- [x] 4.1 Run the command by hand into a scratch folder, with and without a terminal, and start the app. Report what happened.
- [ ] 4.2 Update `packages/create-plumbwell/AGENTS.md`, the root guide's "State of the repository" and `README.md`, and run `pnpm guides:check`. (The package's guide is updated and `pnpm guides:check` passes. The root guide and `README.md` are not updated yet: they were other sessions' to edit.)
- [ ] 4.3 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
