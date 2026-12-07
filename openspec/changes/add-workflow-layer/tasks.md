# Tasks

## 0. Rulings of 7 December 2026

The owner ruled on the first wave of research (`docs/build/decisions.md`). Build each of these with the group it belongs to.

- [ ] 0.1 Have the `skills` installer also write the pinned skills where the one agent that does not read `.agents/skills/` looks; try it on Windows (D34).
- [ ] 0.2 Say nothing against the Superpowers plugin beside the pinned copies: it is allowed (D35).

## 1. Read, then design

- [ ] 1.1 Read the findings of `spike-agent-surfaces` (`docs/research/agent-surfaces.md`): where each agent finds skills, duplicate skills with the plugin on, and whether naming `using-superpowers` in the guide works.
- [ ] 1.2 Check the current documentation of OpenSpec, Superpowers and the `skills` installer; note versions and the date, and add each fact relied on to the product specification's section 15.
- [ ] 1.3 Write `design.md`: the pinned versions and commit, the paths in a generated app, the text of `config.yaml`'s rules, where "the lesson was given" is kept (the person's stated preferences in `.plumbwell/local.json`, spec 5.3, unless the spike says otherwise), how a short-path fix is recorded, and "Tests deferred".

## 2. OpenSpec in the template

- [ ] 2.1 Add OpenSpec to `templates/default/package.json` at an exact version and initialise `openspec/` with empty `changes` and `specs`.
- [ ] 2.2 Write `openspec/config.yaml`: the project context, the rule that a proposal states who can see and change each piece of data, and the rule that a task list ends with the checks.
- [ ] 2.3 Add a proposal template with the access section, and make a proposal without it fail validation.
- [ ] 2.4 Put OpenSpec's skills in `.agents/skills/`.

## 3. Superpowers in the template

- [ ] 3.1 Install every Superpowers skill with the `skills` installer at one pinned commit; commit `skills-lock.json`. Record the licence.
- [ ] 3.2 Add the lines to the template's `AGENTS.md`, inside the sections `agent-guide` names: `using-superpowers` first in "Start here"; the plan lives in the change folder; testing follows the app's own rule.

## 4. The words for the process

- [ ] 4.1 In the guide: new behaviour becomes a change before code; stop for a yes with a short plain summary; build task by task; archive when accepted.
- [ ] 4.2 In the guide: the short path, what counts as small, how it is recorded, and when to leave it.
- [ ] 4.3 In the guide: the one-time lesson for a proposal, a task list and an archive, and where "given" is noted.
- [ ] 4.4 Read every added line against "name the outcome, not one agent's feature" (decision record 0011).

## 5. Unit tests

- [ ] 5.1 If the check on the access section or on the lock file's hashes is code in this repository, unit-test its pure part. The rest of this change is text and configuration and has none.

## 6. Finish

- [ ] 6.1 Run OpenSpec's validation inside the template and confirm a proposal with no access section fails.
- [ ] 6.2 Update `templates/AGENTS.md` (layout, and how pins are moved), and run `pnpm guides:check`.
- [ ] 6.3 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
