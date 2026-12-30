# Guide for agents: `scripts`

## What this directory is for

Repository scripts that are not part of any package: the guides, conventions, skills and roadmap checks, which run inside `pnpm check`, and two that are run by hand.

## Layout

- `scripts/guides/rules.mjs`: the rules as pure functions, and the list of working directories.
- `scripts/guides/check.mjs`: reads the repository and applies the rules (`pnpm guides:check`).
- `scripts/guides/rules.test.mjs`: tests for the rules.
- `scripts/conventions/rules.mjs`: the rules of a rule file in `conventions/base` as pure functions: its fields, its body's four parts, unique ids and the limit on the always tier.
- `scripts/conventions/check.mjs`: reads `conventions/base` and applies them.
- `scripts/conventions/rules.test.mjs`: tests for the rules.
- `scripts/skills/rules.mjs`: the rules of a skill's file as pure functions: its form, what it names, the routing table, its copies and its words. `scripts/skills/check.mjs` applies them (`pnpm skills:check`) and `scripts/skills/copy.mjs` makes the copies (`pnpm skills:copy`); `scripts/skills/files.mjs` tells both where they are.
- `scripts/skills/agent-words.json`: the words that belong to one agent, one line each. `scripts/skills/planned.json`: skills the app's guide names before they are built, each with the open change that builds it.
- `scripts/skills/rules.test.mjs`: tests for the rules.
- `scripts/roadmap/rules.mjs`: the rules of `docs/build/roadmap.json` as pure functions: what makes it valid, the wave of each item, and the build plan and issue text written from it.
- `scripts/roadmap/build.mjs`: writes `docs/build/build-plan.md` (`pnpm roadmap:build`) or checks it and the change folders (`pnpm roadmap:check`).
- `scripts/roadmap/issues.mjs`: makes GitHub's issues match the roadmap (`pnpm roadmap:issues`). Run by hand; it needs `gh` signed in, and it never closes or deletes an issue.
- `scripts/roadmap/rules.test.mjs`: tests for the rules.
- `scripts/harness/`: what every layer of test shares (decision record 0012). Nothing that ships may import it.
  - `scripts/harness/recordings/`: recorded answers of the outside tools, one file for each situation; `scripts/harness/recordings.mjs` reads them. `scripts/harness/fake-edge.mjs` answers from them in a unit test, and `scripts/harness/stand-ins/` as programs on the path.
  - `scripts/harness/scrub.mjs`: replaces private values before a recording is saved. `scripts/harness/scrub.test.mjs` is the gate that re-reads every recording.
  - `scripts/harness/scratch-app.mjs`, `scripts/harness/no-terminal.mjs`, `scripts/harness/secrets.mjs`: an app outside the repository, a run with no terminal and a time limit, a made-up key.
  - `scripts/harness/result-schema.mjs`: holds a command's output to the published shape.
  - `scripts/harness/test-commands.mjs`: `pnpm test:commands`.
- `scripts/template/check.mjs`: copies `templates/default` to a fresh folder and installs, type-checks, lints, tests and builds it with no edits (`pnpm template:check`). About a minute and it needs the network, so it is not part of `pnpm check`; run it after any change to the template.
- `scripts/spec-pdf/build.py` and `scripts/spec-pdf/spec.css`: build the product specification as a PDF. Needs pandoc and the Python package weasyprint; not part of `pnpm check`. Run it after the specification changes.

## Before you work here

- `docs/conventions.md`: the names, the shape of the code and the habits that apply everywhere.
- `docs/decisions/README.md`: record 0005.
- The root guide's "Directory guides", for what the check enforces.
- The header of `scripts/guides/rules.mjs`.

### Skills

None.

## Conventions

- **Plain JavaScript modules run by Node** (`.mjs`). No build step and no new library.
- **A check prints one line per problem and exits non-zero.** The line names the file and the problem in plain words, so it alone says what to fix. A check never fixes anything itself.
- **A check in `pnpm check` must stay cheap**: well under a second each.
- **Pure logic apart from file access**, so it can be unit-tested: `scripts/guides/rules.mjs` takes text and a listing and returns problems; `scripts/guides/check.mjs` is the only part that reads the disk.
- **The working directories are listed once**, in `scripts/guides/rules.mjs`: every folder under `packages` with a `package.json`, and a fixed list. A new top-level working directory is added there, with its guide and a row in the root guide's table.
- **Two guides checks, on purpose.** `scripts/guides/rules.mjs` holds this repository's guides. `packages/plumbwell/src/guides/rules.ts` holds a generated app's; its reading of paths was copied from here and then adapted. Neither imports the other, and this one is the source: carry a mistake put right here over to that one.
- **A template's own guide is not a guide to this repository.** The check skips every `AGENTS.md` inside a template folder.

## Testing here

- Unit tests for pure logic, beside the script as `*.test.mjs`. A test that starts a process is `*.loop.test.mjs` and runs only under `pnpm test:commands`.
- After a change to `scripts/harness`, run `pnpm test:commands`.
- To add a recording: run the tool in a plain shell, pass its output through `scrub`, read it for names, and give it its tool, version, date and origin.

```sh
pnpm exec vitest run scripts
pnpm guides:check
pnpm roadmap:check
node scripts/conventions/check.mjs
pnpm skills:check
pnpm test:commands
```

## How it connects

- **Reads:** every `AGENTS.md` and `CLAUDE.md` outside dot-folders and templates, the `package.json` files (for script names), `.agents/skills` and `openspec/changes`.
- **Reads also:** `conventions/base`, for the conventions check. Its format is written for authors in `conventions/AGENTS.md`; a change to a rule of that check changes that guide too.
- **Reads also:** `skills`, `library`, the template's skills, guide and lock file, and the command table of `packages/plumbwell` as text, for the skills check. It runs nothing.
- **Run by:** `pnpm check` and continuous integration. The roadmap scripts read `docs/build/roadmap.json` and the folders under `openspec/changes`.
- **Came from:** the owner's WildSignal repository, adapted to this one's directories.

## When to change this guide

When a script is added, moved or removed, or when a rule of the guides, conventions or skills check changes. The change that does it updates this guide in the same pull request and names it in its proposal.
