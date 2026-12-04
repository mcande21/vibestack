# Tasks

## 1. Prepare

- [x] 1.1 Read the product specification (spec 9.1), and what `docs/research/` already holds on the subject.
- [x] 1.2 Read the current documentation of each tool involved, and note the version and the date. No version is published for Codex; the others are in the document.

## 2. Answer

- [ ] 2.1 Where does each supported agent look for skills, does it read `.agents/skills/`, and how is a skill called by name? Not ticked (4 December 2026): answered from documentation only; trial A waits on the owner.
- [ ] 2.2 Which hook events does each agent have today, what does a blocking hook return, and where is the hook file kept? Not ticked (4 December 2026): answered from documentation only; trial A.
- [ ] 2.3 With the Superpowers plugin turned on and the pinned copies in the repository, does a session see each skill twice, and does it change what the agent does? Not ticked (4 December 2026): the trial is written (C); nothing was run.
- [ ] 2.4 Does naming `using-superpowers` on the first line of `AGENTS.md` make an agent check for a skill as reliably as the plugin's own hook does? Not ticked (4 December 2026): the trial is written (B); nothing was run.
- [ ] 2.5 Where does each agent read its MCP configuration for one project, and can a server be scoped to that project? Not ticked (4 December 2026): answered from documentation only; trial A.
- [ ] 2.6 What is the smallest hook file per agent that calls one `plumbwell` command and blocks on its exit code? Not ticked (4 December 2026): drafted in the document, not tried.

## 3. Write up

- [ ] 3.1 Write `docs/research/agent-surfaces.md`: the conclusion first, then each question with its answer, what was tried, and what could not be tried and why. Not ticked (4 December 2026): the documentation part is written; what was tried is still to add.
- [x] 3.2 Add each fact relied on to the product specification's section 15, with where it was checked and the date. Not ticked (4 December 2026): listed under "Proposed edits" in the document. *Done in the pass that applied all nine documents' proposed edits, 4 December 2026; the specification's other sections were left for the owner (`docs/research/wave-0-findings.md`).*
- [x] 3.3 Add what the owner must choose to `docs/build/open-questions.md`, each with a default. Not ticked (4 December 2026): listed under "Proposed edits". *Done in the pass that applied all nine documents' proposed edits, 4 December 2026; the specification's other sections were left for the owner (`docs/research/wave-0-findings.md`).*
- [x] 3.4 Correct any change this feeds (`add-workflow-layer`, `add-agent-hooks`, `add-service-connections`) where the findings differ from its proposal, and `docs/build/roadmap.json` if a dependency changes. Run `pnpm roadmap:build`. Not ticked (4 December 2026): listed under "Proposed edits"; no dependency changes. *Done in the pass that applied all nine documents' proposed edits, 4 December 2026; the specification's other sections were left for the owner (`docs/research/wave-0-findings.md`).*
- [ ] 3.5 Check that no key, token, project identifier, name or email address is in anything written, and that nothing from a trial is left running or committed.

## 4. Finish

- [ ] 4.1 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
- [ ] 4.2 Report to the owner in a few lines: the answer, what it changes, and what waits on them.
