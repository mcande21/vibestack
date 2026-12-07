# Proposal: A sandbox of real accounts for trying set-up

Tracked in: [mcande21/vibestack#46](https://github.com/mcande21/vibestack/issues/46)

## Why

Set-up creates a repository, two databases and a hosting project on real services. No stand-in can show that it works; today it is tried only by a person walking the journey. The research designs a sandbox: three accounts that own nothing real, a small standing set held at a known state, and everything else made new for each run (`docs/research/testing-cloud-sandbox.md`). It also shows the danger. A sandbox must delete what it makes, and Plumbwell's rule is that nothing it ships deletes a cloud project. Decision record 0012 makes the sandbox layer 6 and says where its code may live (spec 11.2, 12.2).

**This change does not start until the owner accepts decision record 0012 (D49).** Its trials and everything built on them also wait for the owner's sandbox accounts and keys (D46).

## What Changes

- `scripts/sandbox/`: the mark every sandbox resource carries, the one function through which anything is emptied or deleted, and the check of whose key is held before any run (spec 11.2; root guide, "Rules that do not bend").
- A rule inside `pnpm check`: nothing under `packages`, `templates`, `skills`, `library` or `plugins` imports `scripts/sandbox` or names a call that deletes a project or a repository (spec 11.2).
- A new command, `pnpm test:sandbox`: with no keys it says so; with them it sweeps, brings the standing set to a named state, and tries one set-up step. Outside `pnpm check`, one run at a time (spec 8.1, 12.2; D46).
- The trials the research could not run, done by hand with the owner's accounts and written down.

Requirements covered: none; this builds the product specification's section 12.2 as decision record 0012 rules on it. Phase: 1.

Design waits on: the owner's sandbox accounts and the trials in `docs/research/testing-cloud-sandbox.md`, "Trials that wait on the owner". No time, limit or call in that document has been tried. `design.md` is written in two parts: the safe parts in task 1.2, and the rest after the trials (task 4.2).

## Capabilities

### New Capabilities

- `test-sandbox`: how set-up is tried against real services without anything shipped being able to delete, and without touching an account that holds anything real.

### Modified Capabilities

- None.

## Impact

- `scripts/sandbox/` (new), a rule beside the other checks in `scripts`, the root `package.json` (one script).
- Guides affected: `scripts/AGENTS.md` (layout; the rule that nothing outside may call `scripts/sandbox`), `packages/plumbwell/AGENTS.md` ("Testing here"), the root guide (commands table).

## Out of scope

- A scheduled run, and any paid plan (D46).
- Anything a person does in a browser: making an account, a first sign-in, installing the GitHub App. Those are walked by a person (`verify-phase-1`).
- Calling Plumbwell's own set-up to prepare a state. A fault in set-up would then hide inside its own fixture.

## Needs from the owner

- The sandbox accounts and three scoped keys, as listed in `docs/research/testing-cloud-sandbox.md`, "What the owner needs to set up", placed where the agent's environment keeps secrets. Plumbwell never makes an account.
- A yes to create and delete sandbox projects during the trials.
- Tasks 1 to 3 need none of this and can be built first.

## Open questions

- D49: does the owner accept decision record 0012? Default: no, and this change does not start.
- D46, answered 7 Dec 2026: the owner makes the sandbox accounts when ready; free plans; no shared project and no scheduled run yet. Until then only signed-out answers are recorded.
- D24, answered 7 Dec 2026: where an agent cannot reach the database's own port, migrations go by a road that needs only web traffic. The trials here are where that is first tried against a hosted project.

## Needs

- Needs: `add-test-harness`, `add-setup-flow`.
- Unblocks: Nothing.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
