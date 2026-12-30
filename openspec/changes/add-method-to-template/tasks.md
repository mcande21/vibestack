# Tasks

## 1. Read

- [x] 1.1 Read `scripts/guides/rules.mjs`, the template as it stands, and what `plumbwell conventions build` writes. Correct this design where they differ.

## 2. The guides check

- [x] 2.1 The rules as pure functions in `packages/plumbwell`: missing guide, missing section, dead path, dead skill, length, a record missing from the list.
- [x] 2.2 The list of working directories, with every folder under `src/features`.
- [x] 2.3 `guides check` in the registry, with `--json` and one plain line per problem that says the fix.
- [x] 2.4 Unit tests for each rule in 2.1 and for 2.2.

## 3. The guides in the template

- [x] 3.1 Write a guide for each working directory of the template, four sections each, in the template's voice, naming no one agent's feature.
- [x] 3.2 Run `plumbwell conventions build` so each carries its rules, and confirm every guide is under 150 lines.
- [x] 3.3 Add to the template's root guide: read the list of decisions before planning; add a record with a costly choice; add a guide with a new working directory.

## 4. The decision records

- [x] 4.1 Write `docs/decisions/README.md` in the template: the format and the list.
- [x] 4.2 Write the four records, a few plain paragraphs each.
- [x] 4.3 Run `plumbwell guides check` against the template and fix what it finds.

## 5. Finish

- [x] 5.1 Update `packages/plumbwell/AGENTS.md`, `templates/AGENTS.md` and `scripts/AGENTS.md`, and run `pnpm guides:check`.
- [x] 5.2 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened. Run on Linux on 30 December 2026: `pnpm check`, `pnpm test:commands` and `pnpm template:check` all passed.
