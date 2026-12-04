# Tasks

## 1. Prepare

- [ ] 1.1 Read the product specification (spec 12.2), and what `docs/research/` already holds on the subject.
- [ ] 1.2 Read the current documentation of each tool involved, and note the version and the date.
- [ ] 1.3 Ask the owner for what "Needs from the owner" lists. Do not start a trial that needs it without it.

## 2. Answer

- [ ] 2.1 Running the template in place: answered, with what was tried.
- [ ] 2.2 A database with no Docker: answered, with what was tried.
- [ ] 2.3 Access-rule tests: answered, with what was tried.
- [ ] 2.4 Signed-in people in a test: answered, with what was tried.
- [ ] 2.5 Seeing the app: answered, with what was tried.
- [ ] 2.6 What is pure logic here: answered, with what was tried.
- [ ] 2.7 Time: answered, with what was tried.

## 3. Write up

- [ ] 3.1 Write `docs/research/testing-app-loop.md`: the conclusion first, then each question with its answer, what was tried, and what could not be tried and why.
- [ ] 3.2 Add each fact relied on to the product specification's section 15, with where it was checked and the date.
- [ ] 3.3 Add what the owner must choose to `docs/build/open-questions.md`, each with a default.
- [ ] 3.4 Correct any change this feeds (`research-test-architecture`) where the findings differ from its proposal, and `docs/build/roadmap.json` if a dependency changes. Run `pnpm roadmap:build`.
- [ ] 3.5 Check that no key, token, project identifier, name or email address is in anything written, and that nothing from a trial is left running or committed.

## 4. Finish

- [ ] 4.1 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
- [ ] 4.2 Report to the owner in a few lines: the answer, what it changes, and what waits on them.
