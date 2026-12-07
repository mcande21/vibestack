# Proposal: A fast loop for the template, in place

Tracked in: [mcande21/vibestack#43](https://github.com/mcande21/vibestack/issues/43)

## Why

The only check of the template today copies it to a fresh folder and installs it there: about a minute, and it needs the network (`pnpm template:check`). That proves a copy is clean; it is too slow to run after every edit. The research ran the same checks in place in about 13 seconds, and found that access-rule tests in an in-process Postgres take 2 to 3 seconds and caught a real hole (`docs/research/testing-app-loop.md`). Decision record 0012 makes this layer 4 of how Plumbwell is tested (spec 12.2).

**This change does not start until the owner accepts decision record 0012 (D49).**

## What Changes

- A new command, `pnpm test:template`: installs the template in place when needed, then runs the template's own type-check, lint, unit tests, access-rule tests and build there, with no setting present, and prints the time of each. Outside `pnpm check` (spec 12.2; D42).
- The in-place install becomes the ready-made `node_modules` that the scratch-app maker links to (decision record 0012).
- Continuous integration runs `pnpm template:check` on pull requests that touch `templates` or `packages/create-plumbwell` (spec 12.2).

Requirements covered: none; this builds the product specification's section 12.2 as decision record 0012 rules on it. Phase: 1.

## Capabilities

### New Capabilities

- `template-loop`: how the template is tried in seconds where it sits, and when the fresh-copy check runs.

### Modified Capabilities

- None.

## Impact

- `scripts/template/` (a second script and shared rules), the root `package.json` (one script), `.github/workflows/ci.yml`.
- Guides affected: `templates/AGENTS.md` ("Testing here"), `scripts/AGENTS.md` (layout), the root guide (commands table).

## Out of scope

- Writing the access-rule tests or the stand-in for what a Supabase project provides. They are the template's own and ship with it: `add-auth-and-starter-schema` and `add-checks` (D25).
- Sign-in and signed-in pages against a real project: `add-test-sandbox`.
- Seeing a page in a browser. A browser is used when present and never required (decision record 0011).
- Putting any of this inside `pnpm check` (D42).

## Needs from the owner

- Nothing beyond the ruling on decision record 0012.

## Open questions

- D49: does the owner accept decision record 0012? Default: no, and this change does not start.
- D25, answered 7 Dec 2026: access-rule tests run in an in-process Postgres before every commit, and through the app's own client against the development project before a merge. This change runs the first tier; the second waits on `add-test-sandbox`.
- D42, answered 7 Dec 2026: the template's own checks stay out of `pnpm check`, behind their own command.

## Needs

- Needs: `add-test-harness`, `add-auth-and-starter-schema`.
- Unblocks: Nothing.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
