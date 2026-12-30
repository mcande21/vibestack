# Design: Decision records and directory guides in a generated app

## Relies on

- `docs/conventions.md`, sections 1 (the name of a decision record), 2, 3 (one source for anything copied; the registry), 4 and 7 (name the outcome, not one agent's feature). It proposes no change to them.
- Decision records 0002, 0005, 0007, 0009 and 0011 of this repository: the template's first records restate four of them for a person.
- `scripts/guides/rules.mjs`, the check this repository uses, and `openspec/changes/add-conventions-build/design.md` (the marks).

## The contract other changes rely on

**Command.** `plumbwell guides check`, with `--json`. Exit 0 or 1. JSON: `{ "status": "ok" }` or `{ "status": "failed", "code": "guides", "problems": [{ "path", "problem", "fix" }] }`. Each problem is printed in the fix-message form `add-checks` sets.

**Working directories of a generated app.** The directories the product specification's layout names, and every folder directly under `src/features`: `src/app`, `src/features/<name>`, `src/components`, `src/lib`, `src/lib/supabase`, `src/server`, `supabase`, `docs`, `openspec`. The list is one file in the command; a `directory` rule's `scope` must be one of them.

**A guide's sections**, in order: "What this directory is for", "Layout", "Conventions" (generated, between the marks), "Testing here". The root guide is built by `add-agent-guides-to-template` and is checked for length and for naming `docs/conventions.md` and `docs/decisions/`.

**Records.** `docs/decisions/README.md` (the list and the format) and `docs/decisions/NNNN-short-title.md`: `0001-the-stack`, `0002-data-through-the-server`, `0003-changes-through-openspec`, `0004-two-databases`.

## Choices

- **The rules are copied from `scripts/guides/rules.mjs` into the package and adapted**, not imported: nothing under `packages` imports from `scripts`. The package's copy becomes the source for what both need in common only if a later change shows the two drifting; say so in `scripts/AGENTS.md`.
- **Four sections, not this repository's seven.** A generated app's guides are read by a person's agent on small tasks; "Before you work here", "How it connects" and "When to change this guide" are folded into the first two. The product specification names these four (7.6).
- **The records are written for the person**, a few plain paragraphs each, with no word left unexplained.

## Run on

Linux. Paths are compared with forward slashes on every system. Nothing needs the owner's accounts.

## Where the build differs from the plan

- **The root guide's paths are not checked.** It names folders and files that later work makes, on purpose, and says so.
- **Guides name only what is there.** `supabase/migrations` is kept by a `.gitkeep`; the Supabase clients, which do not exist yet, are named by file name in a table that says when each is made.
- **`openspec` has a guide, and `src` keeps its own.** A guide with no rule scoped to it says so between the marks, so that a rule added later has a place to land.
- **It is also the check `guides`** of `plumbwell check`, through the same function.

## Tests deferred

- A run of `guides check` inside a scaffolded app on the three operating systems (spec 12.2). `add-test-harness` takes it up.
