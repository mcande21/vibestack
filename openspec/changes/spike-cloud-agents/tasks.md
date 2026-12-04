# Tasks

## 1. Prepare

- [x] 1.1 Read the product specification (spec 9.2), and what `docs/research/` already holds on the subject.
- [ ] 1.2 Read the current documentation of each tool involved, and note the version and the date. *(4 Dec 2026: read for all three agents and all three tools; still not found: how Codex cloud pushes and opens pull requests, and Cursor's default network list.)*
- [ ] 1.3 Ask the owner for what "Needs from the owner" lists. Do not start a trial that needs it without it. *(4 Dec 2026: asked, in "Trials that wait on the owner" of the research document; nothing received yet.)*

## 2. Answer

- [ ] 2.1 Can the GitHub, Supabase and Vercel command-line tools and MCP servers sign in by a link the person opens elsewhere, with no browser on the agent's machine? *(4 Dec 2026: answered from documentation and the tools' own text; no sign-in tried.)*
- [ ] 2.2 Where does each environment keep a secret, how is one placed by the person, and how does a command read it? *(4 Dec 2026: answered from documentation only.)*
- [ ] 2.3 Which network hosts must be allowed for scaffolding, installing, set-up and deploying? *(4 Dec 2026: default lists from documentation; plain requests tried in one cloud environment with open network rules; the list for `doctor` is a draft.)*
- [ ] 2.4 Does the account-less temporary deploy work from each environment, and how long does it take? *(4 Dec 2026: not tried; documentation only.)*
- [ ] 2.5 Can the agent push a branch, open a pull request and merge it? *(4 Dec 2026: documentation, and read-only checks in one cloud environment; no push, pull request or merge made.)*
- [ ] 2.6 How does each environment show a running app to the person (its web preview), and what does a command need to do so that it works? *(4 Dec 2026: documentation only; none of the three documents a web preview.)*
- [ ] 2.7 On macOS, Windows and Linux with a local agent: answered, with what was tried. *(4 Dec 2026: nothing tried; needs the owner's machines.)*
- [ ] 2.8 What can `create-plumbwell --assess` read to tell a cloud agent from a local machine, without naming any one agent in shipped text (decision record 0011)? *(4 Dec 2026: observed in one cloud environment; the other two agents unobserved.)*

## 3. Write up

- [ ] 3.1 Write `docs/research/cloud-agents.md`: the conclusion first, then each question with its answer, what was tried, and what could not be tried and why. *(4 Dec 2026: first pass written; to be completed after the trials.)*
- [x] 3.2 Add each fact relied on to the product specification's section 15, with where it was checked and the date. *Done in the pass that applied all nine documents' proposed edits, 4 December 2026; the specification's other sections were left for the owner (`docs/research/wave-0-findings.md`).*
- [x] 3.3 Add what the owner must choose to `docs/build/open-questions.md`, each with a default. *Done in the pass that applied all nine documents' proposed edits, 4 December 2026; the specification's other sections were left for the owner (`docs/research/wave-0-findings.md`).*
- [x] 3.4 Correct any change this feeds (`add-assessment`, `add-temporary-deploy`, `add-secret-capture`, `add-setup-flow`) where the findings differ from its proposal, and `docs/build/roadmap.json` if a dependency changes. Run `pnpm roadmap:build`. *Done in the pass that applied all nine documents' proposed edits, 4 December 2026; the specification's other sections were left for the owner (`docs/research/wave-0-findings.md`).*
- [ ] 3.5 Check that no key, token, project identifier, name or email address is in anything written, and that nothing from a trial is left running or committed.

## 4. Finish

- [ ] 4.1 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
- [ ] 4.2 Report to the owner in a few lines: the answer, what it changes, and what waits on them.
