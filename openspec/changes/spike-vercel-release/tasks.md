# Tasks

## 1. Prepare

- [x] 1.1 Read the product specification (spec 8.4), and what `docs/research/` already holds on the subject.
- [x] 1.2 Read the current documentation of each tool involved, and note the version and the date.
- [ ] 1.3 Ask the owner for what "Needs from the owner" lists. Do not start a trial that needs it without it. *(4 Dec 2026: the request is written in the research document, "Trials that wait on the owner"; nothing provided yet, no trial started.)*

## 2. Answer

- [ ] 2.1 Staging and production on the free plan: answered, with what was tried. *(4 Dec 2026: answered from documentation in `docs/research/vercel-release.md`; not tried, no account yet.)*
- [ ] 2.2 What can "undo" reach back to, how fast, and for how long are earlier deployments kept? *(4 Dec 2026: answered from documentation in `docs/research/vercel-release.md`; not tried, no account yet.)*
- [ ] 2.3 How does each environment get its own settings, so that staging and previews use the development database and production uses the production one, never crossed? *(4 Dec 2026: answered from documentation in `docs/research/vercel-release.md`; not tried, no account yet.)*
- [ ] 2.4 How does "ship it" learn that the staged version is the one that passed the checks? *(4 Dec 2026: answered from documentation in `docs/research/vercel-release.md`; not tried, no account yet.)*
- [ ] 2.5 Do the checks fit in the Vercel build? *(4 Dec 2026: answered from documentation in `docs/research/vercel-release.md`; not tried, no account yet.)*
- [ ] 2.6 The exact form of adding a sensitive setting with no prompt, in bash, zsh, PowerShell and cmd: answered, with what was tried. *(4 Dec 2026: answered from documentation in `docs/research/vercel-release.md`; not tried, no account yet.)*
- [ ] 2.7 Can Vercel be connected to a GitHub repository from the command line, or must the person click? *(4 Dec 2026: answered from documentation in `docs/research/vercel-release.md`; not tried, no account yet.)*

## 3. Write up

- [ ] 3.1 Write `docs/research/vercel-release.md`: the conclusion first, then each question with its answer, what was tried, and what could not be tried and why. *(4 Dec 2026: first version written, from documentation only; "what was tried" waits on the trials.)*
- [x] 3.2 Add each fact relied on to the product specification's section 15, with where it was checked and the date. *(4 Dec 2026: listed under "Proposed edits" in the research document; not made.) *Done in the pass that applied all nine documents' proposed edits, 4 December 2026; the specification's other sections were left for the owner (`docs/research/wave-0-findings.md`).*
- [x] 3.3 Add what the owner must choose to `docs/build/open-questions.md`, each with a default. *(4 Dec 2026: listed under "Proposed edits" in the research document; not made.) *Done in the pass that applied all nine documents' proposed edits, 4 December 2026; the specification's other sections were left for the owner (`docs/research/wave-0-findings.md`).*
- [x] 3.4 Correct any change this feeds (`add-check-runners`, `add-setup-vercel`, `add-ship-and-undo`) where the findings differ from its proposal, and `docs/build/roadmap.json` if a dependency changes. Run `pnpm roadmap:build`. *(4 Dec 2026: listed under "Proposed edits" in the research document; not made.) *Done in the pass that applied all nine documents' proposed edits, 4 December 2026; the specification's other sections were left for the owner (`docs/research/wave-0-findings.md`).*
- [ ] 3.5 Check that no key, token, project identifier, name or email address is in anything written, and that nothing from a trial is left running or committed.

## 4. Finish

- [ ] 4.1 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
- [ ] 4.2 Report to the owner in a few lines: the answer, what it changes, and what waits on them.
