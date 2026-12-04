# Tasks

## 1. Prepare

- [x] 1.1 Read the product specification (spec 12.2), and what `docs/research/` already holds on the subject.
- [x] 1.2 Read the current documentation of each tool involved, and note the version and the date.
- [ ] 1.3 Ask the owner for what "Needs from the owner" lists. Do not start a trial that needs it without it. (No project was available on 4 December 2026. No trial that needs one was started.)

## 2. Answer

- [x] 2.1 Running the template in place: answered, with what was tried. (Tried in a stand-in folder; the real `templates/default` was being built.)
- [ ] 2.2 A database with no Docker: answered, with what was tried. (The in-process option was tried. The three options on a hosted project are answered from documentation only.)
- [x] 2.3 Access-rule tests: answered, with what was tried.
- [ ] 2.4 Signed-in people in a test: answered, with what was tried. (Answered from documentation only; needs a project.)
- [ ] 2.5 Seeing the app: answered, with what was tried. (Tried in one cloud environment only; the others wait on `spike-cloud-agents`.)
- [x] 2.6 What is pure logic here: answered, with what was tried.
- [x] 2.7 Time: answered, with what was tried.

## 3. Write up

- [x] 3.1 Write `docs/research/testing-app-loop.md`: the conclusion first, then each question with its answer, what was tried, and what could not be tried and why.
- [x] 3.2 Add each fact relied on to the product specification's section 15, with where it was checked and the date. (Not made: listed under "Proposed edits" in the findings.) *Done in the pass that applied all nine documents' proposed edits, 4 December 2026; the specification's other sections were left for the owner (`docs/research/wave-0-findings.md`).*
- [x] 3.3 Add what the owner must choose to `docs/build/open-questions.md`, each with a default. (Not made: listed under "Proposed edits".) *Done in the pass that applied all nine documents' proposed edits, 4 December 2026; the specification's other sections were left for the owner (`docs/research/wave-0-findings.md`).*
- [x] 3.4 Correct any change this feeds (`research-test-architecture`) where the findings differ from its proposal, and `docs/build/roadmap.json` if a dependency changes. Run `pnpm roadmap:build`. (Not made: listed under "Proposed edits". No dependency changes.) *Done in the pass that applied all nine documents' proposed edits, 4 December 2026; the specification's other sections were left for the owner (`docs/research/wave-0-findings.md`).*
- [x] 3.5 Check that no key, token, project identifier, name or email address is in anything written, and that nothing from a trial is left running or committed.

## 4. Finish

- [x] 4.1 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
- [x] 4.2 Report to the owner in a few lines: the answer, what it changes, and what waits on them.
