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

**A check's result:** `status` (`ok`, `todo_auto`, `todo_human`, `warn`), `say` (one plain sentence) and `next` (a command, or a human-action payload when the status is `todo_human`). The frame adds two statuses a check never returns itself: `skipped` (by `--quick`) and `waiting` (a dependency is not `ok`), with `waits_on`.

**The document:**

```json
{
  "status": "ok",
  "checks": [{ "id": "node_version", "group": "machine", "label": "Node is recent enough", "status": "ok", "say": "..." }],
  "next": null
}
```

The top `status` and exit code follow the first check in order that is not `ok`: all `ok` (or `warn` only) gives `ok` and 0; `todo_human` gives `human_action_required` and 10, with that check's payload at the top level beside `checks`; `todo_auto` gives `ok` and 0 with `next` set to the command to run. "Not a Plumbwell app" is `failed`, code `not_a_plumbwell_app`.

**Ids added here:** `node_version`, `git_installed`, `package_manager`, `plumbwell_project`, `env_files_ignored`, `no_secret_under_public_name`. Later changes add theirs to the registry and nothing else.

**State files.** `.plumbwell/project.json`: `template_version` now; later changes add the identifiers the specification's table lists. `.plumbwell/local.json`: `last_doctor` (for showing, never for deciding), and later the resume point of set-up. Both are read through one module that checks their shape and treats a missing or broken file as empty.

**Skill.** `skills/plumb-status/SKILL.md`, named `plumb-status`.

## Choices

- **The order is worked out from `needs`,** not from the order of the registry, and a circle is a bug caught in a unit test.
- **The quick form is defined by the `network` field,** so "under a second" stays true as checks are added, without anyone remembering to exclude one.
- **`warn` does not change the exit code.** A warning is told to the person; it never blocks the next step.
- **The skill names outcomes only.** It says "run the command and show the result"; it does not name any agent's way of showing a list (decision record 0011).

## Run on

Linux. The machine checks read versions and paths that differ by operating system; Windows and macOS are walked by hand. Nothing here needs the owner's accounts.

## Tests deferred

- The skill evaluation of the product specification, 12.2 (does the agent load `plumb-status` and show one next step). `research-test-agent-runs` covers how.
- A contract test of the `--json` document against a published shape (`add-test-harness`).
