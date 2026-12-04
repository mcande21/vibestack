# Tasks

## 1. Prepare

- [ ] 1.1 Read the product specification (spec 9.2), and what `docs/research/` already holds on the subject.
- [ ] 1.2 Read the current documentation of each tool involved, and note the version and the date.
- [ ] 1.3 Ask the owner for what "Needs from the owner" lists. Do not start a trial that needs it without it.

## 2. Answer

- [ ] 2.1 Can the GitHub, Supabase and Vercel command-line tools and MCP servers sign in by a link the person opens elsewhere, with no browser on the agent's machine?
- [ ] 2.2 Where does each environment keep a secret, how is one placed by the person, and how does a command read it?
- [ ] 2.3 Which network hosts must be allowed for scaffolding, installing, set-up and deploying?
- [ ] 2.4 Does the account-less temporary deploy work from each environment, and how long does it take?
- [ ] 2.5 Can the agent push a branch, open a pull request and merge it?
- [ ] 2.6 How does each environment show a running app to the person (its web preview), and what does a command need to do so that it works?
- [ ] 2.7 On macOS, Windows and Linux with a local agent: answered, with what was tried.
- [ ] 2.8 What can `create-plumbwell --assess` read to tell a cloud agent from a local machine, without naming any one agent in shipped text (decision record 0011)?

## 3. Write up

- [ ] 3.1 Write `docs/research/cloud-agents.md`: the conclusion first, then each question with its answer, what was tried, and what could not be tried and why.
- [ ] 3.2 Add each fact relied on to the product specification's section 15, with where it was checked and the date.
- [ ] 3.3 Add what the owner must choose to `docs/build/open-questions.md`, each with a default.
- [ ] 3.4 Correct any change this feeds (`add-assessment`, `add-temporary-deploy`, `add-secret-capture`, `add-setup-flow`) where the findings differ from its proposal, and `docs/build/roadmap.json` if a dependency changes. Run `pnpm roadmap:build`.
- [ ] 3.5 Check that no key, token, project identifier, name or email address is in anything written, and that nothing from a trial is left running or committed.

## 4. Finish

- [ ] 4.1 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
- [ ] 4.2 Report to the owner in a few lines: the answer, what it changes, and what waits on them.
