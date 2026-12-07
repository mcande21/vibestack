# Design: plumbwell doctor and the status skill

## Relies on

- `docs/conventions.md`, sections 2 (expected failures are values; fail closed), 3 (the registry; a skill holds judgment, a command holds procedure; state that can be checked is not stored) and 4. It proposes no change to them.
- Decision records 0003, 0004 and 0011.
- Product specification, sections 5.3, 5.4 and 5.5.
- The contract in `openspec/changes/add-runtime-cli/design.md`.

## The contract other changes rely on

**Command.** `plumbwell doctor [--json] [--quick] [--only <id>]`.

**A check** is one line in `src/doctor/registry.ts`:

```ts
export interface Check {
  id: string; // snake_case, stable: "node_version", "supabase_auth"
  group: "machine" | "accounts" | "cloud" | "wiring" | "database" | "agent" | "safety";
  label: string; // plain words
  needs: string[]; // ids that must be ok first
  network: boolean; // skipped by --quick
  run(context: Context): Promise<CheckResult>;
}
```

The check itself is written in the file of its group under `src/doctor/checks/`, as a pure `decide...` function over plain values and a `Check` whose `run` reads those values. `Context` (in `src/doctor/check.ts`) is all a check may ask of the machine: `root` (the app's folder, or undefined), `env`, `runProgram(name, args)`, `isOnPath(name)`, `readText(path)` and `listNames()`. It gives no way to read the cache. The real one is built in `src/doctor/edge.ts`, the only module of doctor that reads files, runs programs or reads the clock; a test hands in a plain object.

**A check's result:** `status` (`ok`, `todo_auto`, `todo_human`, `warn`), `say` (one plain sentence) and `next`. A check builds it with `okCheck`, `todoAuto`, `todoHuman` or `warn`. For `todo_auto`, `next` is the command to run or, where no command does the step, one plain instruction for the agent ("Add the lines ... to .gitignore"). For `todo_human` it is the person's step, printed as `url` (where there is one), `then` and `verify`; `then` is `plumbwell doctor` and `verify` is `plumbwell doctor --only <id>` unless the check says otherwise. For `warn`, `next` is optional: what to try. The frame adds two statuses a check never returns itself: `skipped` (by `--quick`) and `waiting` (a dependency is not `ok`), with `waits_on`. A dependency that is `warn`, `skipped` or `waiting` is not known to hold, so what needs it waits too.

**The document:**

```json
{
  "status": "ok",
  "checks": [{ "id": "node_version", "group": "machine", "label": "Node is recent enough", "status": "ok", "say": "..." }],
  "next": null,
  "say": "Machine\n  [done] Node is recent enough.\n\nEverything checked is in order."
}
```

`say` is the checklist in plain words, which the frame prints when `--json` is not given.

The top `status` and exit code follow the first check in order that is `todo_auto` or `todo_human`: `todo_human` gives `human_action_required` and 10, with that check's payload (`step` is the check's id) at the top level beside `checks`, and no `next` key; `todo_auto` gives `ok` and 0 with `next` set to the step. With nothing to do, the result is `ok` and 0, and `next` is what the first `warn` says to try, or `null`. When the `plumbwell_project` check is run and does not hold, the whole result is `failed`, code `not_a_plumbwell_app`, exit 1, with no list. Other failures: `unknown_check` (an `--only` id that is not registered), `unknown_option` and `missing_value`.

**Ids added here:** `node_version`, `git_installed`, `package_manager`, `plumbwell_project`, `env_files_ignored`, `no_secret_under_public_name`. Later changes add theirs to the registry and nothing else.

**State files.** `.plumbwell/project.json`: `template_version` now; later changes add the identifiers the specification's table lists. `.plumbwell/local.json`: `last_doctor` (`at`, `status`, and each check's `id` and `status`; for showing, never for deciding), and later the resume point of set-up. Both are read through one module, `src/doctor/state.ts`, that checks their shape and treats a missing or broken file as empty. Writing replaces the keys given and leaves every other key in place, so that an older `plumbwell` does not drop what a newer one wrote. Doctor writes `last_doctor` after each run inside an app, and only when Git ignores `.plumbwell/local.json`; where it does not, nothing is written.

**What makes a folder a Plumbwell app:** `.plumbwell/project.json` in it or in a folder above it. That folder is the app's folder, and checks read from there. A project file that is there and cannot be read is `warn`, not `ok`.

**Skill.** `skills/plumb-status/SKILL.md`, named `plumb-status`.

## Choices

- **The order is worked out from `needs`,** not from the order of the registry, and a circle is a bug caught in a unit test.
- **The quick form is defined by the `network` field,** so "under a second" stays true as checks are added, without anyone remembering to exclude one.
- **`warn` does not change the exit code.** A warning is told to the person; it never blocks the next step.
- **A warning is the next step only when nothing is left to do.** The specification says the next step is that of the first check that is not `ok`; read strictly, an early "not known" would hide a later step a person must take. A `warn` is always shown in the list.
- **The Node that is asked is the one found by name** (`node --version`), because that is the one the app's scripts get. The oldest allowed is 22.20.0, the same as this package's `engines`.
- **The package manager is read from the lock file** in the app's folder, and looked for on the path without being started, so the quick form stays quick.
- **`env_files_ignored` asks Git** (`git check-ignore` over `.env`, `.env.local` and `.env.production`, and `git ls-files` for a settings file Git already keeps). `.env.example` is meant to be kept. Outside a Git repository the answer is "not known".
- **`no_secret_under_public_name` reads names only,** from the `.env*` files in the app's folder and from the session's settings, with the same endings and the same one allowed name (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) as the template's `src/lib/env.ts`.
- **Without `--json`, the checklist is the answer.** When a person must act, the frame prints that one step and the checklist goes to standard error as progress.
- **`Io` gained `cwd`,** the folder the command was started in, set in `bin.ts`. It is optional so that a stand-in may leave it out.
- **Doctor runs programs from its own edge for now.** No module in the package runs other programs yet; when one is added, `runProgram` moves there.
- **The skill names outcomes only.** It says "run the command and show the result"; it does not name any agent's way of showing a list (decision record 0011).

## Run on

Linux. The machine checks read versions and paths that differ by operating system; Windows and macOS are walked by hand. Nothing here needs the owner's accounts.

## Not built here

- The two rulings of 7 December 2026 (D34: compare `.claude/skills/` with the lock file as well; D35: mention the Superpowers plugin beside the pinned copies once). Both belong to the agent group, which this change leaves to the changes that build the lock file and the pinned copies (`add-workflow-layer`, `add-owned-files`). There is no lock file to compare with yet. Tasks 0.1 and 0.2 stay open and move with that group.
- The template does not yet carry `.plumbwell/project.json` or ignore `.plumbwell/local.json`; the scaffolding changes add them. Until then doctor writes no cache.

## Tests deferred

- Running the real edge (`src/doctor/edge.ts`): it starts programs and reads files, so it was walked by hand in a scratch folder on Linux, not unit tested.

- The skill evaluation of the product specification, 12.2 (does the agent load `plumb-status` and show one next step). `research-test-agent-runs` covers how.
- A contract test of the `--json` document against a published shape (`add-test-harness`).
