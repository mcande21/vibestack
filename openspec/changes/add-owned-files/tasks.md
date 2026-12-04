# Tasks

## 1. Read

- [ ] 1.1 Read the registry of checks in `packages/plumbwell` and what the template holds by now. List every file and section the product specification's section 7.7 gives to Plumbwell, and correct this design where the template differs.

## 2. Marks and the record

- [ ] 2.1 Add the marks to each owned file and section in the template.
- [ ] 2.2 The function that builds the record from a list of paths and contents: hashes with line endings made the same; sections by their marks.
- [ ] 2.3 Write `.plumbwell/owned.json` when the template is copied (in `packages/create-plumbwell`), and a check here that the template's own record is current.
- [ ] 2.4 Unit tests for 2.2: a file, a section, changed line endings give the same hash, a changed character does not.

## 3. The check

- [ ] 3.1 `owned` in the registry of checks: edited, missing, record missing; each with its fix message.
- [ ] 3.2 `plumbwell owned restore <path>`.
- [ ] 3.3 Unit tests for the comparison and for each failure's message.

## 4. Bypass

- [ ] 4.1 Read `bypasses.md` from the change the branch is building; refuse an entry with no reason or no agreement; refuse any entry for a check that is not bypassable.
- [ ] 4.2 `plumbwell check --bypass <name> --why "<reason>"` writes the entry; a bypassed check prints that it was bypassed, as text and as data.
- [ ] 4.3 Unit tests: a valid bypass, no open change, no reason, `secrets`, `access-rules` and `owned` refused.
- [ ] 4.4 The lines in the template's root guide: which files the agent may not edit, and to say what is skipped and why and wait for a yes before writing a bypass.

## 5. Finish

- [ ] 5.1 Update `packages/plumbwell/AGENTS.md` and `templates/AGENTS.md`, and run `pnpm guides:check`.
- [ ] 5.2 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
