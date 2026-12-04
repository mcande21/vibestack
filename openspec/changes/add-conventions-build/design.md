# Design: plumbwell conventions build

## Relies on

- `docs/conventions.md`, sections 2 (pure centre, thin edge), 3 (one source for anything copied; generated files are never edited by hand; the registry) and 4 (commands). It proposes no change to them.
- Decision records 0001, 0003 and 0011.
- `openspec/changes/add-runtime-cli/design.md` (the command frame and result shapes) and `openspec/changes/add-conventions-catalogue/design.md` (the rule-file format).
- Product specification, sections 7.6 and 7.7; `docs/research/conventions-catalogue.md`.

## The contract other changes rely on

**Commands.** `plumbwell conventions build` and `plumbwell conventions build --check`, with `--json`. Exit 0 or 1; neither ever needs a person.

**Paths in a generated app.**

| Path | Holds | Written by |
|---|---|---|
| `.agents/skills/plumb-conventions/rules/<id>.md` | The app's copy of each base rule file | The scaffolder; later `plumbwell update` |
| `conventions/<id>.md` | A rule the app added itself | The person's agent |
| `docs/conventions.md` | The index: one line per always-read rule, grouped by area | The build |
| `<scope>/AGENTS.md`, between the marks | One line per rule scoped there | The build |
| `.agents/skills/plumb-conventions/references/<id>.md` | The body of every rule | The build |
| `.agents/skills/plumb-conventions/SKILL.md` | How to find a rule's body by id or area | Shipped |

**Marks.** A whole generated file starts with a comment naming the command. A generated section of a guide sits between `<!-- plumbwell:conventions:start -->` and `<!-- plumbwell:conventions:end -->`. `add-owned-files` reuses the same form for everything Plumbwell owns.

**JSON.** `{ "status": "ok", "written": [paths], "rules": { "always": n, "directory": n, "on_demand": n } }`; on failure `status: "failed"`, `code` one of `stale`, `over_budget`, `no_guide`, `no_marks`, `bad_rule`, and `problems`, a list of `{ "path", "problem" }`.

**Budgets.** Always tier at most 25 rules; root guide under 200 lines; a directory guide under 150 lines.

## Choices

- **Order is fixed**: areas in the order of the product specification's table, rules by id within an area, so that two builds never differ.
- **The planner is pure**: rule files and current guide texts in, a list of files and their new contents out. Reading and writing are a thin layer, and `--check` is the same plan compared and not written.
- **The base rules reach the template by a copy command in this repository**, and a check here compares the copies with `conventions/base`.

## Run on

Linux. Line endings are written as `\n` on every system, so that the stale check does not fail on Windows. Nothing needs the owner's accounts.

## Tests deferred

- A run of the built command inside a scaffolded app (spec 12.2). `add-test-harness` takes it up.
