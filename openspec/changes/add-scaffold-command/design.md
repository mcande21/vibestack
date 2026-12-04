# Design: create-plumbwell makes a running app

## Relies on

- `docs/conventions.md`, sections 2 (pure centre, thin edge; one module runs other programs), 3 (one source for anything copied), 4 (commands) and 5 (outside services). It proposes no change to them.
- Decision records 0003 and 0004.
- Product specification, sections 4.1, 5.1, 5.2 and 9.3.
- The contract in `openspec/changes/add-runtime-cli/design.md`.

## The contract other changes rely on

**Command.** `create-plumbwell [name]` with these flags:

| Flag | Meaning |
|---|---|
| `--json` | One JSON document on standard output |
| `--here` | Scaffold into the current folder, which must be empty apart from Git's own folder |
| `--no-install` | Copy and commit, do not install |
| `--help`, `--version` | As today |

**Exit codes and results** are those of `add-runtime-cli`: `ok` 0, `failed` 1, `human_action_required` 10.

**The `ok` document:**

```json
{
  "status": "ok",
  "path": "/abs/path/my-app",
  "installed": true,
  "committed": true,
  "next": "npx plumbwell setup"
}
```

**Failure codes** (`code` in a `failed` result): `name_missing`, `folder_in_use`, `node_too_old`, `git_missing`, `install_failed`, `commit_failed`. A missing Git identity is `human_action_required` with step `git_identity`.

**What is written.** The template's files, with the app's name put where the template marks it; `.plumbwell/project.json` holding the template version (spec 5.3); one commit with a plain message. Nothing is written outside the target folder.

## Choices

- **The contract is shared with `plumbwell` by importing, if the first task finds that `npx` can carry it cheaply; otherwise by a copied file with a check.** `add-runtime-cli` left this to here. Decide in task 1.2 and record the ruling in `docs/build/decisions.md`.
- **The template travels inside the package** as a copied folder made at build time from `templates/default`, never edited there (conventions, section 3). Nothing under `packages` imports from `templates`; it is data.
- **Each step checks whether it is done** before doing it, so a second run finishes an interrupted first run.
- **Prompts use Node's own `readline`.** No prompt library.
- **The checks are pure functions** over values the edge reads (the version string, whether a program was found, Git's settings), so each message is unit-tested.

## Run on

Linux, in this session. Windows and macOS are P0 (spec 9.3) and are walked by hand until `add-test-harness` gives a way to run them; path separators and `npx` shims are the known hazards.

## Tests deferred

- The template layer of the product specification, 12.2: scaffold to a scratch folder, install, type-check, lint and build, on three operating systems. It spawns processes, so it is not written now; `add-test-harness` takes it up.
