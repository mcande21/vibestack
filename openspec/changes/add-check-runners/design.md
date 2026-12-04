# Design: Where the checks run

The Vercel build step waits on `spike-vercel-release`. The Git hooks and the continuous-integration file are designed now.

## Relies on

- `docs/conventions.md`, sections 3 (a skill holds judgment, a command holds procedure), 4 (commands) and 5 (continuous-integration actions pinned to a commit). It proposes no change to them.
- Decision records 0001 and 0003.
- `docs/research/hooks.md`, sections 1, 4 and 5, with the owner's answers; `openspec/changes/add-checks/design.md`.

## The contract other changes rely on

**Command.** `plumbwell hook <event>`, events `pre-commit`, `pre-push`, `ci`, `build`, and `plumbwell hook status` and `plumbwell hook install`. Exit 0 or 1. Later, `add-agent-hooks` adds its own events to the same table.

| Event | Runs |
|---|---|
| `pre-commit` | `plumbwell check --staged --fast` |
| `pre-push` | `plumbwell check`, then the app's lint, type-check and build scripts |
| `ci` | The same as `pre-push`, on the whole tree |
| `build` | Set by the spike's findings: at least the checks that read files only |

**Files in a generated app.**

| Path | Holds |
|---|---|
| `.plumbwell/hooks/pre-commit`, `.plumbwell/hooks/pre-push` | One line each: `npx plumbwell hook <event>` |
| `package.json`, `prepare` script | `plumbwell hook install`, which sets Git's `core.hooksPath` to `.plumbwell/hooks` |
| `.github/workflows/checks.yml` | Install, then `npx plumbwell hook ci`, on every push and pull request; actions pinned to a commit |

**`hook install`** exits 0 and prints nothing when there is no Git repository or when it runs inside a build, so that an install never fails because of it.

**`hook status`** gives `{ "status": "ok" | "failed", "hooks_path", "say" }`; `add-doctor`'s check for the hooks calls it.

## Choices

- **`core.hooksPath`, not files copied into `.git`**: nothing to copy, no symbolic link (they break on Windows), and the hook files are versioned with the app.
- **One POSIX line per hook file.** Git for Windows runs hook files through its bundled shell. To be confirmed on Windows before the change is accepted; input is read in Node, never in shell.
- **The heavy checks are at push, not at commit**, so that a commit stays fast and an agent has no reason to skip it.
- **The continuous-integration file needs no secret** for the checks that read files. Whether it also runs the database advisors, and with what sign-in, follows the spike on Supabase and is decided in `add-checks`.

## Run on

Linux. To be run on Windows and macOS before the change is accepted: the hook files, the executable bit, `prepare`. The Vercel build and the workflow need the owner's accounts.

## Tests deferred

- A commit, a push and a deploy with a planted fault in a scaffolded app, on the three operating systems (spec 12.2). `add-test-harness` and `verify-phase-1` take them up.
