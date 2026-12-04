# Design: Set-up as a new app's first change

## Relies on

- `docs/conventions.md`, sections 3 (a registry where later work plugs in; state that can be checked is not stored) and 4 (commands). It proposes no change to them.
- Decision records 0002, 0003, 0004 and 0009.
- Product specification, sections 4.1, 5.4, 7.5 and 8.1.

## The contract other changes rely on

**Path in a generated app:** `openspec/changes/set-up-project/` with `proposal.md`, `tasks.md` and delta specs for two capabilities, `hosting-and-configuration` and `accounts`. After archiving, those are the app's first specs.

**Tasks**, in the order of section 8.1. Each line ends with the command or skill that does it.

| Task | Done when these `doctor` groups pass |
|---|---|
| GitHub: an account, a repository, the agent's access | Accounts (GitHub) |
| Supabase: two projects, the starter schema on both | Accounts (Supabase), Cloud (Supabase), Database |
| Vercel: connected to the repository, settings for each environment | Accounts (Vercel), Cloud (Vercel), Wiring |
| First deploy to staging and to production | Cloud (staging and production kept apart) |
| The agent connected to both services | Agent (service connections) |
| Sign up in the live app as its first user and admin | Read from the production database: one profile with the admin role |

The exact check ids come from `add-doctor`; this change maps each task to them in one registry file in `packages/plumbwell`, one line per task.

**Ticking.** `plumbwell setup` ticks a task in `tasks.md` when its checks pass and unticks nothing. A ticked task that stops being true is reported by `doctor`, not unticked, so that the file's history stays honest. Nothing but this step edits the ticks.

## Choices

- **The change is a file in the template, not written at scaffold time.** It is the same for every app, so it is copied like any other file; the app's name is the only thing filled in.
- **The look is not a task.** The questions come before any account and may be skipped (spec 4.1).
- **Archiving is the agent's step, after the person signs up.** It is the lesson in what an archive is (FR-FLOW-013), so it is not hidden inside a command.

## Run on

Linux, for the files and the ticking logic. The walk to an archive needs the owner's accounts and is part of `verify-phase-1`.

## Tests deferred

- A provisioning run that ends with the change archived (spec 12.2). It waits on `research-test-cloud-sandbox` and `add-test-harness`.
