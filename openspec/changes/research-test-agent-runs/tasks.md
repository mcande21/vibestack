# Tasks

## 1. Prepare

- [x] 1.1 Read the product specification (spec 12.1, 12.2), and what `docs/research/` already holds on the subject.
- [x] 1.2 Read the current documentation of each tool involved, and note the version and the date.
- [ ] 1.3 Ask the owner for what "Needs from the owner" lists. Do not start a trial that needs it without it. *Asked in the write-up (section 10). No trial was started; waits on the owner.*

## 2. Answer

- [ ] 2.1 Running an agent with no person present: answered, with what was tried. *Answered from documentation and design only (4 December 2026). Stays open until the trial in section 10 of the findings has run.*
- [ ] 2.2 Standing in for the person: answered, with what was tried. *Answered from documentation and design only (4 December 2026). Stays open until the trial in section 10 of the findings has run.*
- [ ] 2.3 What is scored: answered, with what was tried. *Answered from documentation and design only (4 December 2026). Stays open until the trial in section 10 of the findings has run.*
- [ ] 2.4 Three sizes of test: answered, with what was tried. *Answered from documentation and design only (4 December 2026). Stays open until the trial in section 10 of the findings has run.*
- [ ] 2.5 The same answer twice: answered, with what was tried. *Answered from documentation and design only (4 December 2026). Stays open until the trial in section 10 of the findings has run.*
- [x] 2.6 The cheap layer: answered, with what was tried.
- [x] 2.7 What exists: answered, with what was tried.
- [x] 2.8 Reference features: answered, with what was tried.

## 3. Write up

- [x] 3.1 Write `docs/research/testing-agent-runs.md`: the conclusion first, then each question with its answer, what was tried, and what could not be tried and why.
- [x] 3.2 Add each fact relied on to the product specification's section 15, with where it was checked and the date. *Done in the pass that applied all nine documents' proposed edits, 4 December 2026; the specification's other sections were left for the owner (`docs/research/wave-0-findings.md`).*
- [x] 3.3 Add what the owner must choose to `docs/build/open-questions.md`, each with a default. *Done in the pass that applied all nine documents' proposed edits, 4 December 2026; the specification's other sections were left for the owner (`docs/research/wave-0-findings.md`).*
- [x] 3.4 Correct any change this feeds (`research-test-architecture`, `verify-phase-1`) where the findings differ from its proposal, and `docs/build/roadmap.json` if a dependency changes. Run `pnpm roadmap:build`. *Done in the pass that applied all nine documents' proposed edits, 4 December 2026; the specification's other sections were left for the owner (`docs/research/wave-0-findings.md`).*
- [x] 3.5 Check that no key, token, project identifier, name or email address is in anything written, and that nothing from a trial is left running or committed.

## 4. Finish

- [ ] 4.1 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened. *Run on 4 December 2026: lint, type-check and 112 unit tests passed; `guides:check` failed on a `conventions` folder that another change (`add-conventions-catalogue`) was adding at the time, so the later steps did not run. `pnpm spec:validate` run alone passed (42 of 42). Run again once that change lands.*
- [ ] 4.2 Report to the owner in a few lines: the answer, what it changes, and what waits on them.
