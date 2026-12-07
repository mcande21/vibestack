# Tasks

## 0. Rulings of 7 December 2026

The owner ruled on the first wave of research (`docs/build/decisions.md`). Build each of these with the group it belongs to.

- [ ] 0.1 Access-rule tests: the in-process tier at a commit; the tier through the app's own client against the development project before a merge, tried once a project exists (D25).

## 1. Read

- [ ] 1.1 Read the findings of `spike-vercel-release` in `docs/research/vercel-release.md`. Write the Vercel build's part of `design.md` (the build command, which checks run there, the time they add) and correct the rest where the findings differ.

## 2. The hook command

- [ ] 2.1 The table of events and what each runs, as data; `hook <event>` in the registry.
- [ ] 2.2 `hook install`: set `core.hooksPath`; do nothing, quietly, with no repository or inside a build.
- [ ] 2.3 `hook status`, with `--json`.
- [ ] 2.4 Unit tests: each event's list of checks, an unknown event fails, the decision to do nothing in `install`.

## 3. The template

- [ ] 3.1 `.plumbwell/hooks/pre-commit` and `pre-push`, one line each, with the executable bit recorded in Git.
- [ ] 3.2 The `prepare` script in the template's `package.json`.
- [ ] 3.3 `.github/workflows/checks.yml`, actions pinned to a commit, no secret needed.
- [ ] 3.4 The Vercel build step, as the design now says.
- [ ] 3.5 Three lines in the template's root guide: run the checks before saying work is done; never skip a hook; a blocked commit prints its own fix.

## 4. Try it

- [ ] 4.1 In a copy of the template: a commit with a planted fault is refused with the fix message; a clean commit takes a few seconds. Record the times.
- [ ] 4.2 With the owner's accounts: a skipped hook is caught by the workflow and by the Vercel build. Record what was seen.
- [ ] 4.3 Add each outside fact relied on to the product specification's section 15, with the date.

## 5. Finish

- [ ] 5.1 Update `packages/plumbwell/AGENTS.md` and `templates/AGENTS.md`, and run `pnpm guides:check`.
- [ ] 5.2 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
