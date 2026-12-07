# Tasks

## 1. Read

- [x] 1.1 Read the product specification, sections 4.1, 4.6, 5.2, 6.3, 6.4, 7.2 and 11.1, decision records 0003 and 0011, and `skills/AGENTS.md`.
- [x] 1.2 Read `add-runtime-cli` and `add-doctor` as built, for the payload and the check ids. Correct `design.md` where they differ.
- [x] 1.3 Check the Agent Skills format against its current documentation; note the date.

## 2. Write the skill

- [x] 2.1 `skills/plumb-concierge/SKILL.md`: the header, with a description in the person's situation, not in jargon.
- [x] 2.2 How to render a human-action payload, and the order: say, wait, verify, then.
- [x] 2.3 The account steps: GitHub first, then Supabase, then Vercel; what "someone else opens the repository" changes.
- [x] 2.4 What is never done for the person: an account, terms, payment, a human check.
- [x] 2.5 The voice rules in short, pointing to the reference file.
- [x] 2.6 `references/voice.md`: each rule with one good and one poor example.
- [x] 2.7 The vendor-bundle offer: when, once, and going on without it.

## 3. Copy and check

- [ ] 3.1 Copy the skill into `templates/default/.agents/skills/plumb-concierge/` the way `skills/AGENTS.md` says copies are made; if no way exists yet, add the smallest one and describe it there. Not done: no way of copying exists, and `templates/default` was being edited by another change when this was built (`design.md`, "Not done in this change").
- [x] 3.2 Check the row for it in the template's routing table (`add-agent-guides-to-template`).
- [x] 3.3 Read every line against "name the outcome, not one agent's feature", and against the skill rules (name matches folder, under 500 lines).
- [x] 3.4 There is no pure logic in this change, so no unit test is written. Say so in the pull request.

## 4. Finish

- [ ] 4.1 Update `skills/AGENTS.md` and `templates/AGENTS.md`, and run `pnpm guides:check`. Done for `skills/AGENTS.md`; `templates/AGENTS.md` waits on 3.1.
- [x] 4.2 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
