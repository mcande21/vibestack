# Tasks

## 1. Design

- [ ] 1.1 Read the findings of `spike-supabase-automation`: the exact commands that run with no Docker, creating a project with no prompt, the password, the sign-in addresses.
- [ ] 1.2 Check each command and flag against Supabase's current documentation and add it to the product specification's section 15 with the date.
- [ ] 1.3 Write `design.md`: the step ids, the keys under `supabase` in `.plumbwell/project.json`, the failure codes, the interface of the Supabase module, and the function `add-setup-vercel` calls to set sign-in addresses.

## 2. Build

- [ ] 2.1 The Supabase module: one small interface (signed in, organisations, create, status, keys, migrate, types, set addresses), so that it can be stood in for in a test.
- [ ] 2.2 The step "sign-in": satisfied, or a payload in the cloud or the local form.
- [ ] 2.3 The step "organisation": the only one, or a question that a flag can answer.
- [ ] 2.4 The step "two projects": the plan says both free projects are used; create each only if it does not exist; write identity to `.plumbwell/project.json`.
- [ ] 2.5 The step "ready": wait with progress on standard error and a time limit that fails plainly.
- [ ] 2.6 The step "keys": write the development settings where the agent runs; refuse a tracked file; never the legacy keys.
- [ ] 2.7 The step "migrate": the starter migration to both, types from development, every command against a remote project.
- [ ] 2.8 The function that sets a project's sign-in addresses, with its payload for when a person must do it.
- [ ] 2.9 Add the steps to the registry, sharing their "done" checks with `doctor`.

## 3. Unit tests

- [ ] 3.1 The decisions: which project to create given what exists; one organisation or several; a full free plan gives its failure code.
- [ ] 3.2 Which settings are written where; a tracked settings file is refused. Build key-shaped values from parts at run time.
- [ ] 3.3 The plan's wording says that both free projects are used.

## 4. Finish

- [ ] 4.1 Run the steps once against the owner's account, from a machine with no Docker, and note in `design.md` what was run where.
- [ ] 4.2 Update `packages/plumbwell/AGENTS.md`, and run `pnpm guides:check`.
- [ ] 4.3 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
