# Tasks

## 1. Read

- [ ] 1.1 Read the product specification, sections 4.5, 5.4, 5.5 and 10, and `add-runtime-cli`, `add-doctor` and `add-concierge` as built. Correct `design.md` where they differ.
- [ ] 1.2 Check against current documentation, and where the owner's accounts allow against real output, what each tool reports for each condition. Note the version and the date, and add each fact to the product specification's section 15.

## 2. The catalogue

- [ ] 2.1 The `KnownCondition` type, the registry file and `recognise(failure)`.
- [ ] 2.2 The Supabase entries: free-project limit, paused, still starting.
- [ ] 2.3 The Vercel entries: sign-in expired, several teams (ask, and remember the answer).
- [ ] 2.4 The machine entries: port in use, stale packages, Node too old.
- [ ] 2.5 Call `recognise` from the modules that run other programs and make network requests, so every command gets it.
- [ ] 2.6 A check that fails when an entry quotes a number with no listed source or has no `checked` date.

## 3. The paused project

- [ ] 3.1 The `doctor` check: paused, starting, active or not known; the quick form's hint.
- [ ] 3.2 "Wait and check again": a result the agent can poll without asking the person anything.

## 4. Unit tests

- [ ] 4.1 Each entry matches its recorded output and gives its response; near-misses do not match. No recording holds a key, a project identifier or a name.
- [ ] 4.2 An unknown failure gives `code: "unknown"`, exit 1 and a plain sentence.
- [ ] 4.3 The paused check's four states, and the quick form saying "not known" and never "ok" when it cannot tell.

## 5. The words

- [ ] 5.1 Add the section to `skills/plumb-concierge/SKILL.md` on rendering a catalogue response and on waiting, and copy it to the template. Read it against the voice rules and "name the outcome, not one agent's feature".

## 6. Finish

- [ ] 6.1 Update `packages/plumbwell/AGENTS.md` and `skills/AGENTS.md`, and run `pnpm guides:check`.
- [ ] 6.2 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
