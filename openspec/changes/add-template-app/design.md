# Design: The template app

## Relies on

- `docs/conventions.md`, sections 1 (names), 2 (shape of the code), 5 (outside services, exact versions) and 6 (secrets). It proposes no change to them.
- Decision records 0001 (published protocols only) and 0006 (the method ships as files).
- Product specification, sections 7.1, 7.3, 7.5 and 8.3; `docs/research/nextjs-and-vercel.md`.

## The contract other changes rely on

**Paths in a generated app** (from the product specification, 7.1):

| Path | Holds |
|---|---|
| `src/app/` | Routes and layouts |
| `src/features/<name>/` | One feature's parts |
| `src/components/ui/` | shadcn/ui primitives, added with the shadcn command |
| `src/components/` | Shared parts built from them |
| `src/lib/env.ts` | The settings, checked |
| `src/server/actions/`, `src/server/queries/` | Writes and reads |
| `src/types/` | Generated types |

**Scripts in the template's `package.json`:** `dev`, `build`, `typecheck`, `lint`. Later changes add scripts; none renames these.

**Settings** named in `src/lib/env.ts`: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` (spec 8.3). All three are optional in this change; `add-auth-and-starter-schema` decides where each becomes required.

**This repository's check:** `pnpm template:check` copies the template to a scratch folder, installs, and runs the three scripts. It is not in `pnpm check`, which must stay well under a minute.

## Choices

- **The template is not a workspace member.** It is a product file with npm as its package manager; this repository uses pnpm. Whether it can also be run in place is a question for `research-test-app-loop`, and this change does not close it.
- **Versions are read from current documentation when the change is built** (Next.js, React, Tailwind, shadcn/ui) and listed in the product specification's section 15 with the date.
- **The app's name is the one value filled in at scaffold time.** It is written in one place so that `add-scaffold-command` replaces one token.
- **A fixed neutral theme** in the stylesheet, shaped as `add-design-file` will generate it.

## Run on

Linux. The template check should also be run on macOS and Windows before the phase ends; `verify-phase-1` does that.

## Tests deferred

- The end-to-end test that a scaffolded app runs in a browser (spec 12.2).
- The template check in continuous integration on three operating systems.
