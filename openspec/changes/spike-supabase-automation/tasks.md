# Tasks

## 1. Prepare

- [ ] 1.1 Read the product specification (spec 8.1, 8.2), and what `docs/research/` already holds on the subject.
- [ ] 1.2 Read the current documentation of each tool involved, and note the version and the date.
- [ ] 1.3 Ask the owner for what "Needs from the owner" lists. Do not start a trial that needs it without it.

## 2. Answer

- [ ] 2.1 Do `supabase db push`, `db advisors`, `gen types` and `test db` run against a remote project on a machine with no Docker installed at all?
- [ ] 2.2 If `test db` needs Docker, what runs the access-rule tests instead: answered, with what was tried.
- [ ] 2.3 Can the sign-in addresses (site address and redirect addresses) be set from the command line or the Management API, for the staging and production addresses?
- [ ] 2.4 Can two projects be created from the command line with no prompt, and how long does each take to become ready?
- [ ] 2.5 Where should the generated database password live, given decision record 0011, and is it needed at all when every command uses a signed-in session?
- [ ] 2.6 Can the Vercel Marketplace create a Supabase project entirely from the command line (spec 8.2)?
- [ ] 2.7 How is a development database emptied and brought back to the starter schema quickly?

## 3. Write up

- [ ] 3.1 Write `docs/research/supabase-automation.md`: the conclusion first, then each question with its answer, what was tried, and what could not be tried and why.
- [ ] 3.2 Add each fact relied on to the product specification's section 15, with where it was checked and the date.
- [ ] 3.3 Add what the owner must choose to `docs/build/open-questions.md`, each with a default.
- [ ] 3.4 Correct any change this feeds (`add-auth-and-starter-schema`, `add-checks`, `add-setup-supabase`, `research-test-app-loop`) where the findings differ from its proposal, and `docs/build/roadmap.json` if a dependency changes. Run `pnpm roadmap:build`.
- [ ] 3.5 Check that no key, token, project identifier, name or email address is in anything written, and that nothing from a trial is left running or committed.

## 4. Finish

- [ ] 4.1 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
- [ ] 4.2 Report to the owner in a few lines: the answer, what it changes, and what waits on them.
