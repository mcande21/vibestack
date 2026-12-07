# Tasks

## 0. Rulings of 7 December 2026

The owner ruled on the first wave of research (`docs/build/decisions.md`). Build each of these with the group it belongs to.

- [ ] 0.1 In a cloud agent with no repository, the report recommends getting a repository first and never a scaffold (D22).
- [ ] 0.2 Cloud or local is read from a small table of variable names, one line per agent's environment, and `--cloud` and `--local` override it (D33).

## 1. Prepare

- [ ] 1.1 Read the findings of `spike-cloud-agents` (`docs/research/cloud-agents.md`) and correct this proposal and its spec where they differ.
- [ ] 1.2 Write `design.md`: the JSON shape of the report, the names of each kind of place and each recommended step, what is read to tell cloud from local, and where each fact was checked and when.
- [ ] 1.3 Read `packages/create-plumbwell/AGENTS.md` and the scaffolding code as `add-scaffold-command` left it.

## 2. Reading the surroundings

- [ ] 2.1 A pure function from a folder listing and Git's answers to the kind of place: Plumbwell app, empty repository, empty folder, unrelated work, no repository. Say plainly which files count as empty (Git's own folder, a licence, a readme).
- [ ] 2.2 A pure function from the settings the spike names to cloud or local, answering "not known" when it cannot tell.
- [ ] 2.3 The readers for what is installed and what is signed in, through the one module that runs other programs, each with a time limit and "not known" on failure.
- [ ] 2.4 Unit tests for 2.1 and 2.2: every kind of place, the edge cases of "empty", and "not known".

## 3. The report

- [ ] 3.1 A pure function from the findings to the one recommended step, following the table in the product specification, section 5.5.
- [ ] 3.2 `--assess`: gather, decide, print as text or as one JSON document. It writes nothing.
- [ ] 3.3 The refusal inside the scaffolding path when the target holds unrelated work, with its plain sentence.
- [ ] 3.4 Unit tests for 3.1 and for the wording: every row of the table, and that no message names an agent.

## 4. Finish

- [ ] 4.1 Run the assessment by hand in an empty folder, in this repository (unrelated work) and in a scaffolded app. Report what it said.
- [ ] 4.2 Update `packages/create-plumbwell/AGENTS.md` and run `pnpm guides:check`.
- [ ] 4.3 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
