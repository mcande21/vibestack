# Tasks

## 1. Prepare

- [x] 1.1 Read the product specification (spec 12.2), and what `docs/research/` already holds on the subject.
- [ ] 1.2 Read the current documentation of each tool involved, and note the version and the date. *(4 Dec 2026: documentation read and dated; no tool was run, so no tool version is noted.)*
- [ ] 1.3 Ask the owner for what "Needs from the owner" lists. Do not start a trial that needs it without it. *(4 Dec 2026: asked in the document's "What the owner needs to set up"; waits on the owner.)*

## 2. Answer

- [ ] 2.1 What stands ready: answered, with what was tried. *(4 Dec 2026: answered from documentation only; nothing tried, no accounts yet. Stays open until the trials in the document are run.)*
- [ ] 2.2 Limits and waits: answered, with what was tried. *(4 Dec 2026: answered from documentation only; nothing tried, no accounts yet. Stays open until the trials in the document are run.)*
- [ ] 2.3 Reuse or make new: answered, with what was tried. *(4 Dec 2026: answered from documentation only; nothing tried, no accounts yet. Stays open until the trials in the document are run.)*
- [ ] 2.4 Trying one step: answered, with what was tried. *(4 Dec 2026: answered from documentation only; nothing tried, no accounts yet. Stays open until the trials in the document are run.)*
- [ ] 2.5 Keeping the tear-down away from people: answered, with what was tried. *(4 Dec 2026: answered from documentation only; nothing tried, no accounts yet. Stays open until the trials in the document are run.)*
- [ ] 2.6 Keys: answered, with what was tried. *(4 Dec 2026: answered from documentation only; nothing tried, no accounts yet. Stays open until the trials in the document are run.)*
- [ ] 2.7 What it cannot try: answered, with what was tried. *(4 Dec 2026: answered from documentation only; nothing tried, no accounts yet. Stays open until the trials in the document are run.)*
- [ ] 2.8 Cost and time of one full run, and how often it should run by itself: answered, with what was tried. *(4 Dec 2026: answered from documentation only; nothing tried, no accounts yet. Stays open until the trials in the document are run.)*

## 3. Write up

- [ ] 3.1 Write `docs/research/testing-cloud-sandbox.md`: the conclusion first, then each question with its answer, what was tried, and what could not be tried and why. *(4 Dec 2026: first version written, from documentation; "what was tried" is empty until the trials are run.)*
- [x] 3.2 Add each fact relied on to the product specification's section 15, with where it was checked and the date. *Done in the pass that applied all nine documents' proposed edits, 4 December 2026; the specification's other sections were left for the owner (`docs/research/wave-0-findings.md`).*
- [x] 3.3 Add what the owner must choose to `docs/build/open-questions.md`, each with a default. *Done in the pass that applied all nine documents' proposed edits, 4 December 2026; the specification's other sections were left for the owner (`docs/research/wave-0-findings.md`).*
- [x] 3.4 Correct any change this feeds (`research-test-architecture`) where the findings differ from its proposal, and `docs/build/roadmap.json` if a dependency changes. Run `pnpm roadmap:build`. *Done in the pass that applied all nine documents' proposed edits, 4 December 2026; the specification's other sections were left for the owner (`docs/research/wave-0-findings.md`).*
- [ ] 3.5 Check that no key, token, project identifier, name or email address is in anything written, and that nothing from a trial is left running or committed.

## 4. Finish

- [ ] 4.1 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
- [ ] 4.2 Report to the owner in a few lines: the answer, what it changes, and what waits on them.
