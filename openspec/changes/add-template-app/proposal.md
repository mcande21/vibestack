# Proposal: The template app

Tracked in: [mcande21/vibestack#11](https://github.com/mcande21/vibestack/issues/11)

## Why

`templates/default` holds a placeholder. Everything a person receives is copied from it, and five other changes (the scaffolder, the design file, sign-in, the agent's guide, the test harness) cannot start until there is an app to copy and to work in. The app must build, type-check and lint clean the moment it is copied, with no edit by anyone (spec 7.1, 7.5; FR-SCAF-003): a person who is not a developer cannot repair a starting point that is already broken.

## What Changes

- `templates/default` becomes a Next.js app (App Router) in TypeScript with Tailwind and the shadcn/ui primitives the skeleton names (spec 7.5).
- The folder layout of the product specification's section 7.1, as far as this change reaches: `src/app`, `src/features`, `src/components/ui`, `src/components`, `src/lib`, `src/server/actions`, `src/server/queries`, `src/types`.
- `src/lib/env.ts`: the app's settings checked for shape when the app starts, with secrets readable only on the server and no secret under a `NEXT_PUBLIC_` name (spec 7.3, 8.3).
- The page a person first sees: a plain landing page that says the app is running, with a neutral look.
- The app's own `lint`, `typecheck`, `test` and `build` scripts, which pass on a fresh copy with no edits and no settings present (FR-SCAF-003).
- Exact versions in the template's `package.json`; the package manager of a generated app is npm.
- A check in this repository that a copy of the template still installs, type-checks, lints and builds, run on demand and not inside `pnpm check`.

Requirements covered: FR-SCAF-003. Phase: 1.

## Capabilities

### New Capabilities

- `template-app`: the app a person receives on the first day, before sign-in, design choices or the agent's files are added.

### Modified Capabilities

- None.

## Impact

- `templates/default` (replaces the placeholder `README.md`).
- Guides affected: `templates/AGENTS.md` (layout, "Nothing here is linted or built" and "Testing here" all change). The root guide's "State of the repository" and `README.md`.
- No package under `packages` is changed.

## Out of scope

- Sign-in, the database clients and the first table: `add-auth-and-starter-schema`.
- `DESIGN.md` and the theme generated from it: `add-design-file`. This change ships a fixed neutral theme that change replaces.
- The layouts, account page and states: `add-app-shell`.
- The generated `AGENTS.md`, skills, OpenSpec and hooks: `add-agent-guides-to-template`, `add-workflow-layer`, `add-check-runners`.
- Copying the template into a new folder: `add-scaffold-command`.

## Needs from the owner

- Nothing.

## Open questions

- D12 (package manager of a generated app): answered, npm.
- D14 (what the skeleton contains): answered, the product specification's section 7.5.
- D3 (the data access layer): answered; it shapes the empty `src/server` folders made here.

## Needs

- Needs: Nothing.
- Unblocks: `add-test-harness`, `add-scaffold-command`, `add-design-file`, `add-auth-and-starter-schema`, `add-agent-guides-to-template`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
