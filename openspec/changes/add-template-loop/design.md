# Design: a fast loop for the template, in place

## Relies on

- Decision record 0012 and `docs/research/testing-architecture.md`, layer 4.
- `docs/research/testing-app-loop.md`: tried on 4 December 2026 on Linux with Next.js 16.5.0, npm 10.9.9 and PGlite 0.6.1. In place, the checks took about 13 seconds one after another; an install took 10 to 16 seconds.
- `docs/conventions.md`, sections 2 and 3 (one source for anything copied). It proposes no change.
- Decision records 0004 (state that can be checked is not stored) and 0011.
- The owner's rulings D12 (npm), D25 and D42.
- `scripts/template/check.mjs`, which exists, and `makeScratchApp` from `add-test-harness`.

## The contract other changes rely on

| Command | Does | In `pnpm check` |
|---|---|---|
| `pnpm test:template` | Installs in place if needed; runs the five steps in place | No |
| `pnpm test:template --only <step>` | One step: `typecheck`, `lint`, `test`, `access` or `build` | No |
| `pnpm test:template --install` | Installs even when it looks current | No |
| `pnpm template:check` | Unchanged: the fresh copy | No |

- The steps and the list of settings removed from the environment are written once, in `scripts/template/rules.mjs`, and both scripts read them. The access-rule step runs the script the template itself names for it; its name is set by `add-auth-and-starter-schema`, and task 1.1 reads it there.
- "Needs an install" is derived each time: `node_modules` is missing, or the lock file npm keeps inside it is older than `package-lock.json`. Nothing is stored.
- The in-place `node_modules` is the ready-made one `makeScratchApp({ linkModules: true })` links to.

## Choices

- **In place, not a copy.** The loop is for the moment after an edit. The copy proves something else, and stays.
- **npm, not pnpm,** though pnpm installed eight times faster in the study: a generated app uses npm, and the two lay `node_modules` out differently.
- **The harness runs the template's tests and owns none of them.** The access-rule tests and the stand-in for a Supabase project ship with the app.
- **The fresh-copy check moves to pull requests by path,** not to every commit: it needs the network and takes about a minute.

## Run on

To be run on Linux. `add-test-systems` decides whether the fresh-copy check also runs on Windows. Nothing needs the owner's accounts.

## Tests deferred

- The template layer on macOS and Windows on every commit (spec 12.2): D43 rules it down to pull requests and a weekly run; `add-test-systems`.
- Sign-in and signed-in pages (the second tier of D25): `add-test-sandbox`.
- How a page looks: by eye, as `templates/AGENTS.md` says.
