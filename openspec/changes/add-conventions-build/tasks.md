# Tasks

## 1. Read

- [x] 1.1 Read the rule files and the format in `conventions`, the command frame in `packages/plumbwell`, and the template's root guide. Correct this design where they differ.

## 2. The planner

- [x] 2.1 Parse a rule file's front matter and body into a plain value; a malformed file is a `bad_rule` result, not an exception.
- [x] 2.2 Plan the index: always-read summaries grouped by area, in the fixed order.
- [x] 2.3 Plan each guide: replace the text between the marks with the rules scoped there; report a scope with no guide and a guide with no marks.
- [x] 2.4 Plan the reference bodies.
- [x] 2.5 The budgets: 25 always-read rules, 200 lines, 150 lines.
- [x] 2.6 Unit tests for 2.1 to 2.5, including that the same input gives the same output and that only the marked section changes.

## 3. The command

- [x] 3.1 `conventions build` in the registry: read, plan, write; `--check` compares and writes nothing; `--json` in the shape the design gives.
- [x] 3.2 Failure messages, each one plain sentence with the command to run next.

## 4. The template

- [x] 4.1 A command here that copies `conventions/base` into the template's `plumb-conventions` skill, and a check in `pnpm check` that the copies match. (`pnpm --filter plumbwell conventions:copy`; the check is a unit test.)
- [x] 4.2 Write the skill's `SKILL.md`, to the Agent Skills limits, naming no one agent's feature.
- [x] 4.3 Add the marked section to the template's root guide and run the build; commit what it writes. (Built; the commit is left to the owner. A short guide was added in each of the eight directories a rule is scoped to.)

## 5. Finish

- [x] 5.1 Update `packages/plumbwell/AGENTS.md`, `templates/AGENTS.md` and `conventions/AGENTS.md`, and run `pnpm guides:check`.
- [x] 5.2 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
