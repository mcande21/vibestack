# Tasks

## 0. Rulings of 7 December 2026

The owner ruled on the first wave of research (`docs/build/decisions.md`). Build each of these with the group it belongs to.

- [ ] 0.1 The advisors check uses `supabase db advisors` with the remote flag for now; keep the command in one place, since the tool plans to replace it (D27).
- [ ] 0.2 Access-rule tests never call `supabase test db`: they run in an in-process Postgres, with a stand-in for the signed-in person (D25).

## 1. Read

- [ ] 1.1 Read the findings of `spike-supabase-automation` in `docs/research/supabase-automation.md`. Write the advisors' part of `design.md` (the command, its flag, what it needs to sign in) and correct the rest where the findings differ.

## 2. The frame

- [ ] 2.1 `src/checks/registry.ts` and the `Failure` shape; `check` in the command registry with `--json`, `--staged`, `--fast` and `--files`.
- [ ] 2.2 Print a failure as text and as data, filling `fix`, `rerun` and `read` from the rule file.
- [ ] 2.3 Unit tests: the text form, the data form, all checks run when one fails, a check that could not run does not pass.

## 3. The checks that read files

- [ ] 3.1 `secrets`: key shapes, tracked settings files, a secret under a public name. Never print what was found. Tests build key-shaped values from parts at run time.
- [ ] 3.2 `boundary`: browser files, the sign-in client, a database address, the two accepted exceptions.
- [ ] 3.3 `imports`: feature to feature; the secret key's module outside the server.
- [ ] 3.4 `access-rules`, the file part: tables, Row Level Security, policies, from migration files.
- [ ] 3.5 `changes`: code changed, no open change, the short path.
- [ ] 3.6 `generated`: calls `conventions build --check` and compares the other generated files.
- [ ] 3.7 Unit tests for the pure logic of 3.1 to 3.6, with one passing and one failing case each.

## 4. The advisors

- [ ] 4.1 The one module that runs another program, with a time limit and secrets hidden.
- [ ] 4.2 `access-rules`, the hosted part: run the advisors with the remote flag, turn each finding into a failure with its rule id and fix.
- [ ] 4.3 Add the command and flag relied on to the product specification's section 15, with the date checked.

## 4b. From `add-workflow-layer` (7 December 2026)

- [ ] 4b.1 A `changes` check rule: a proposal in an open change with no access section fails, with the fix message. OpenSpec does not enforce it (`openspec/changes/add-workflow-layer/design.md`).
- [ ] 4b.2 Unit tests for that rule.

## 5. Finish

- [ ] 5.1 A check in this repository that every `check` field in `conventions` names a registered check.
- [ ] 5.2 Update `packages/plumbwell/AGENTS.md` and `conventions/AGENTS.md`, and run `pnpm guides:check`.
- [ ] 5.3 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
