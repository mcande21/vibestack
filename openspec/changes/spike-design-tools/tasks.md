# Tasks

## 1. Prepare

- [x] 1.1 Read the product specification (spec 7.5), and what `docs/research/` already holds on the subject.
- [x] 1.2 Read the current documentation of each tool involved, and note the version and the date.

## 2. Answer

- [x] 2.1 Run the detector over a small set of pages, some good and some poor: answered, with what was tried.
- [ ] 2.2 Does the rendered scan run in each agent's cloud environment, and what does it need?
- [x] 2.3 How long do the source scan and the rendered scan take on the template, and do they fit before a commit?
- [x] 2.4 shadcn's own MCP server and skills: answered, with what was tried.
- [x] 2.5 How is the detector's version pinned and its telemetry kept off, checked again against its current documentation?

## 3. Write up

- [x] 3.1 Write `docs/research/design-tools.md`: the conclusion first, then each question with its answer, what was tried, and what could not be tried and why.
- [x] 3.2 Add each fact relied on to the product specification's section 15, with where it was checked and the date. *Done in the pass that applied all nine documents' proposed edits, 4 December 2026; the specification's other sections were left for the owner (`docs/research/wave-0-findings.md`).*
- [x] 3.3 Add what the owner must choose to `docs/build/open-questions.md`, each with a default. *Done in the pass that applied all nine documents' proposed edits, 4 December 2026; the specification's other sections were left for the owner (`docs/research/wave-0-findings.md`).*
- [x] 3.4 Correct any change this feeds (`add-design-checks`) where the findings differ from its proposal, and `docs/build/roadmap.json` if a dependency changes. Run `pnpm roadmap:build`. *Done in the pass that applied all nine documents' proposed edits, 4 December 2026; the specification's other sections were left for the owner (`docs/research/wave-0-findings.md`).*
- [x] 3.5 Check that no key, token, project identifier, name or email address is in anything written, and that nothing from a trial is left running or committed.

## 4. Finish

- [x] 4.1 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
- [ ] 4.2 Report to the owner in a few lines: the answer, what it changes, and what waits on them.
