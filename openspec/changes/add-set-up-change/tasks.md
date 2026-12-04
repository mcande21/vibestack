# Tasks

## 1. Read

- [ ] 1.1 Read the product specification, sections 4.1, 7.5 and 8.1, and the designs of `add-setup-flow`, `add-setup-github`, `add-setup-supabase`, `add-setup-vercel`, `add-service-connections` and `add-doctor` as built. Correct `design.md` where they differ.

## 2. The change in the template

- [ ] 2.1 Write `templates/default/openspec/changes/set-up-project/proposal.md`: what set-up does, what each service is for and what it costs, each price or limit with its link, and that two databases use both free Supabase projects.
- [ ] 2.2 Write its delta specs for `hosting-and-configuration` and `accounts`, with the access section the app's `config.yaml` requires.
- [ ] 2.3 Write its `tasks.md`: the six tasks in order, each naming its one command or concierge step.
- [ ] 2.4 Validate it with the app's own OpenSpec, strictly.

## 3. Ticking from doctor

- [ ] 3.1 Add the registry that maps each task to the `doctor` checks that prove it, one line per task.
- [ ] 3.2 A pure function: given `tasks.md` and a `doctor` result, return the text with the proven tasks ticked. It never unticks.
- [ ] 3.3 Call it from `plumbwell setup` after each step, and report with `--json` which tasks are ticked and the one next step.
- [ ] 3.4 Unit tests for 3.2: a passing check ticks its task; a failing one does not; a ticked task stays ticked; a `tasks.md` the person edited is handled without losing their lines.

## 4. The words

- [ ] 4.1 Add to the template's `AGENTS.md` and to `plumb-status`: when `set-up-project` is open, the next step is its next unticked task; when all are ticked and the person has signed up, archive it and ask what to build.
- [ ] 4.2 Read the added text against the voice rules (spec 6.4) and "name the outcome, not one agent's feature".

## 5. Finish

- [ ] 5.1 Update `templates/AGENTS.md` and `packages/plumbwell/AGENTS.md`, and run `pnpm guides:check`.
- [ ] 5.2 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
