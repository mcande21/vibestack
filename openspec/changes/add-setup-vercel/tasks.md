# Tasks

## 0. Rulings of 7 December 2026

The owner ruled on the first wave of research (`docs/build/decisions.md`). Build each of these with the group it belongs to.

- [ ] 0.1 Make a branch named `release` Vercel's production branch and the main branch staging on the development keys; try it on a free account and record the result (D28).
- [ ] 0.2 Leave staging behind Vercel's sign-in and give a shareable link when asked (D30).
- [ ] 0.3 Stop before creating anything on Vercel when the repository belongs to an organisation (D31).
- [ ] 0.4 Try first, with a real account, whether a commit an agent authored deploys on the free plan, and report to the owner before building on it (D31).

## 1. Design

- [ ] 1.1 Read the findings of `spike-vercel-release`: staging and production on the free plan, connecting the repository, adding a sensitive setting with no prompt on each shell.
- [ ] 1.2 Check each Vercel command and flag against its current documentation and add it to the product specification's section 15 with the date.
- [ ] 1.3 Write `design.md`: the step ids, the keys under `vercel` in `.plumbwell/project.json`, the table of which setting goes to which environment, the failure codes, the interface of the Vercel module.

## 2. Build

- [ ] 2.1 The Vercel module: one small interface (signed in, teams, create and link, connect repository, read and write settings, deploy, status), so that it can be stood in for in a test. A secret is passed so that it never appears in a command line or a log.
- [ ] 2.2 The step "sign-in": satisfied, or a payload in the cloud or the local form.
- [ ] 2.3 The step "project": the only team or a question a flag answers; plan, create and connect to the repository; a payload when the person must grant access.
- [ ] 2.4 The pure function that, from the two projects' values, gives what each environment must hold, and the comparison with what is there.
- [ ] 2.5 The step "settings": write where the agent runs and on Vercel; the secret key sensitive; runnable alone for a new cloud session.
- [ ] 2.6 The step "staging and production", as the spike decided.
- [ ] 2.7 The step "deploy": both, wait with progress and a time limit, check each answers, return the addresses.
- [ ] 2.8 The step "sign-in addresses", calling the function from `add-setup-supabase`.
- [ ] 2.9 Add the steps to the registry, sharing their "done" checks with `doctor`, and write identity to `.plumbwell/project.json`.

## 3. Unit tests

- [ ] 3.1 The settings table: development values never land in production and production values never in previews or staging; a crossed setting is found. Build key-shaped values from parts at run time.
- [ ] 3.2 The secret key is never under a name the browser can read, and never in a printed plan.
- [ ] 3.3 The decisions of each step from the module's answers: satisfied, planned, payload or failure.

## 4. Finish

- [ ] 4.1 Run set-up end to end once with the owner's accounts, from a cloud agent and from one local machine, and note in `design.md` what was run where and on which operating systems.
- [ ] 4.2 Update `packages/plumbwell/AGENTS.md`, and run `pnpm guides:check`.
- [ ] 4.3 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
