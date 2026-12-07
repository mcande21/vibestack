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
| `.agents/skills/plumb-conventions/SKILL.md` | How to find a rule's body by id or area, and how to add a rule of the app's own | Shipped |
| `AGENTS.md`, between the marks | Where the index is, how many rules it holds, and each directory guide that has rules | The build |

A file in the two rule folders is a rule file when its name ends `.md`, except `AGENTS.md` and `CLAUDE.md`, which may be the folder's own guide. A rule the app adds says `added_by: app`. A reference file whose rule is gone is removed by the build, and found by `--check`.

**How the rule files reach an app.** The build never reads this repository's `conventions` folder: in an app it is not there. The one source is `conventions/base`. `pnpm --filter plumbwell conventions:copy` (`packages/plumbwell/scripts/copy-conventions.mjs`) copies it, byte for byte, into `templates/default/.agents/skills/plumb-conventions/rules/`, emptying that folder first. The copies are committed, never edited, and travel to a new app with the rest of the template when `create-plumbwell` copies it; `plumbwell update` will replace them later. A unit test, `packages/plumbwell/test/conventions/template.test.ts`, is the check: it fails in `pnpm check` when a copy differs from `conventions/base`, or when the template's built files are not what the build writes from them. A copy carries no "generated" comment, because a rule file must start with its fields; `added_by: base` and the folder are what mark it as Plumbwell's.

**The skill's `SKILL.md`** is written in the template and is its one source there. `skills` holds Plumbwell's other skills, but nothing copies them into the template yet; when that command is built, this file either moves to `skills/plumb-conventions/` or stays, and its `rules` and `references` folders stay per app either way.

**Marks.** A whole generated file starts with a comment naming the command. A generated section of a guide sits between `<!-- plumbwell:conventions:start -->` and `<!-- plumbwell:conventions:end -->`. `add-owned-files` reuses the same form for everything Plumbwell owns.

**Marks, as built.** In a guide each mark is a line of its own, each once, the start above the end; the build replaces the lines between them and nothing else. The first line between them is a comment that says the section is generated, from what and by which command, then the heading `## Conventions`. `docs/conventions.md` and each reference file start with the same kind of comment.

**JSON.** `{ "status": "ok", "say", "written": [paths], "removed": [paths], "rules": { "always": n, "directory": n, "on_demand": n } }`; `written` holds only the files whose text changed, so a second run gives an empty list. On failure `status: "failed"`, `code`, `say` and `problems`, a list of `{ "path", "problem" }`, each problem one plain sentence with the thing to do. `code` is the gravest kind found, in this order: `no_rules` (no rule file in either folder: the command was run outside an app), `bad_rule`, `no_guide`, `no_marks`, `over_budget`, `stale`. `stale` comes only from `--check`. With any problem the build writes nothing.

**Budgets.** Always tier at most 25 rules; root guide under 200 lines; a directory guide under 150 lines. They are measured on the text the build would write, and they fail a build as well as a check. Only the root guide and the guides that receive rules are measured; every other guide is for `plumbwell guides check`.

## Choices

- **Order is fixed**: areas in the order of the catalogue's format (`work`, `struct`, `bff`, `change`, `data`, `secret`, `err`, `dep`, `docs`, `auth`, `key`, `ui`, `env`), rules by id within an area, so that two builds never differ. The specification's table of areas does not map onto the ids' first words, so it could not set the order. Each area has a plain heading in the index.
- **A line is the rule's summary and its id**, with no title: the format says a summary stands alone.
- **The command validates what it relies on, not the whole format.** In an app nothing else has checked a rule file, so the build checks the fields it uses (`id` and its area and file name, `title`, `summary` and its length, `tier`, `scope`, `added_by`, a body) and that no id is used twice. A scope may not hold `.` or `..`, since it becomes a path the build writes to. The dates, the body's four parts and the rest stay with `scripts/conventions/rules.mjs`, which checks the catalogue here. The package cannot import that script, so the areas and tiers are written in both; `conventions/AGENTS.md` says a change to them changes both.
- **Line endings.** A file that differs from the plan only in its line endings is not stale and is not rewritten.
- **The planner is pure**: rule files and current guide texts in, a list of files and their new contents out. Reading and writing are a thin layer, and `--check` is the same plan compared and not written. The code is `packages/plumbwell/src/conventions/`: `rule.ts` and `plan.ts` are pure, `run.ts` is the command given the app's files, `commands.ts` is the only module that touches the file system.
- **The base rules reach the template by a copy command in this repository**, and a check here compares the copies with `conventions/base` ("How the rule files reach an app", above). The command is a script of the `plumbwell` package and the check is a unit test there, as `create-plumbwell` does for the contract files.
- **The template gets a short guide in each directory a base rule is scoped to**: `docs`, `src`, `src/app`, `src/components`, `src/lib`, `src/lib/supabase`, `src/server` and `supabase`. The proposal expected to write into "each directory guide that exists by then"; none did, and the build fails on a scope with no guide, so without them the template could not be built at all. Each holds a heading, one sentence and the marked section. `add-method-to-template` writes the rest of each guide outside the marks. `supabase` and `src/lib/supabase` hold nothing else yet.
- **The root guide gains a seventh marked section**, `conventions`, after `architecture`. It is 169 lines with it.

## Run on

Linux. Line endings are written as `\n` on every system, so that the stale check does not fail on Windows. Nothing needs the owner's accounts.

## Tests deferred

- A run of the built command inside a scaffolded app (spec 12.2). `add-test-harness` takes it up. It was run by hand in `templates/default`: a first run wrote 57 files, a second wrote none, and `--check` exited 1 after a built file was edited.

## Left for the owner or a later change

- `add-conventions-build` in `docs/build/roadmap.json`, the root `AGENTS.md` and `README.md` are not edited by this change's session; the lines they need are in its report.
- Plumbwell's own skills are not yet copied to `.claude/skills/` in the template as the pinned ones are; `plumb-conventions` is in `.agents/skills/` only.
