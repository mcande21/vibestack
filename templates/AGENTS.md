# Guide for agents: `templates`

## What this directory is for

The app a person receives. `create-plumbwell` copies `templates/default` into a new folder, so every file under it is a product file: it is read by the person's agent and run on the person's machine, not here. Today it holds the bare app: a landing page, the primitives, `DESIGN.md` with a neutral look, the theme generated from it and the checked settings. It also holds the guide the person's agent reads. Sign-in, the database code and the app shell come with later changes.

## Layout

- `templates/default/`: the one template, a Next.js app (App Router, TypeScript, Tailwind, shadcn/ui on Base UI). Its package manager is npm; it is not a member of this repository's pnpm workspace.
- `templates/default/AGENTS.md`: the guide the person's agent reads first, under 200 lines, with `templates/default/CLAUDE.md` beside it, one line that imports it. Its seven sections and the comment marks around each (`<!-- plumbwell:<name>:start -->`, `<!-- plumbwell:<name>:end -->`) are a contract other changes rely on: a later change adds lines inside a section, not a new section. The last heading and what follows it belong to the person. It names skills, commands and paths that later changes add.
- `templates/default/next.config.ts`: sets `agentRules: false` and `experimental.agentUpgrade: false`, so that `next dev` writes nothing into that guide. Keep both.
- `templates/default/package.json`: exact versions, and the scripts `dev`, `build`, `start`, `typecheck`, `lint` and `test`. Later changes add scripts; none renames these.
- `templates/default/src/app/`: routes and layouts. `templates/default/src/app/layout.tsx` loads the fonts, each under the variable `--font-` and its name in lower case with hyphens.
- `templates/default/DESIGN.md`: the app's look, in Google's DESIGN.md format. It is what `plumbwell design init` writes with no answers.
- `templates/default/src/app/globals.css`: the stylesheet. The part between the two `plumbwell:theme` comments is the theme, light and dark, generated from `DESIGN.md`; the rest maps it to Tailwind's names.
- `templates/default/src/components/ui/`: the fifteen shadcn/ui primitives. `templates/default/components.json` is the shadcn command's settings.
- `templates/default/src/components/`: shared parts built from the primitives.
- `templates/default/src/lib/env.ts`: the settings, checked; the only module that reads them. `templates/default/.env.example` lists their names.
- `templates/default/src/lib/app-config.ts`: the app's name and description, the one place the scaffolder fills in.
- `templates/default/src/features/`, `templates/default/src/server/actions/`, `templates/default/src/server/queries/`, `templates/default/src/types/`, `templates/default/supabase/migrations/`: empty, each kept by a `.gitkeep`, until a later change fills them.
- `templates/default/openspec/`: OpenSpec as `openspec init` wrote it, with `templates/default/openspec/config.yaml` (the stack's rules for every proposal and task list) and `templates/default/openspec/templates/` (where a proposal and a task list start). `changes` and `specs` start empty.
- `templates/default/.agents/skills/`: the pinned skills from outside, never edited: OpenSpec's seven, written by `openspec init` from the version in `templates/default/package.json`, and Superpowers' fifteen, written by the `skills` installer at one commit. `templates/default/.claude/skills/` holds a copy of each, file for file.
- `templates/default/skills-lock.json`: the installer's record of the commit and a content hash for each of Superpowers' skills.
- `templates/default/.agents/skills/plumb-conventions/`: the app's rules. `rules` holds exact copies of `conventions/base`; `references` is built from them; `templates/default/.agents/skills/plumb-conventions/SKILL.md` is written here and is its one source.
- `templates/default/docs/conventions.md`: the index of always-read rules. Built, never edited.
- An `AGENTS.md` in each working directory of the app (`docs`, `openspec`, `supabase`, `src` and five folders under it): what it is for, its layout, the marked "Conventions" section the build fills, and how to test there. The list of working directories is in `packages/plumbwell/src/guides/rules.ts`, and `plumbwell guides check` holds the guides to it.
- `templates/default/docs/decisions/`: the list of the app's decision records and the four it starts with, written for the person to read.
- `templates/default/.agents/skills/plumb-status/`, `templates/default/.agents/skills/plumb-concierge/` and the same under `templates/default/.claude/skills/`: copies of `skills`, never edited here. `templates/default/.claude/skills/plumb-conventions/` holds a copy of that skill's one file.
- The full layout the template grows into is in `docs/spec/01-product-specification.md`, section 7.1.

## Before you work here

- `docs/conventions.md`: the names, the shape of the code and the habits that apply everywhere.
- `docs/decisions/README.md`: records 0001, 0002 and 0006.
- `docs/spec/01-product-specification.md`, sections 6 (what the agent in a generated app must do) and 7 (what the app contains and the rules it enforces).
- `docs/build/open-questions.md`: several rows (the data layer, the package manager, the skeleton's contents) decide what goes here.

### Skills

- `supabase:supabase`: if your session has it, before writing a migration, a policy or a Supabase client helper for the template.
- `supabase:supabase-postgres-best-practices`: if your session has it, before writing any SQL for the template.
- `vercel:react-best-practices`: if your session has it, before writing React or Next.js code for the template.
- `context7`: if your session has it, before using a Next.js, Supabase or shadcn/ui API. Follow the documentation, not memory.

## Conventions

- **Two audiences, kept apart.** This guide is for agents working on Plumbwell. The `AGENTS.md`, `CLAUDE.md` and skills inside a template are written for the person's agent. When you edit files inside a template your session may load the template's own guide as if it were instructions for you: it is not. This guide and the root guide are.
- **The guides check skips a template's contents.** `pnpm guides:check` does not treat an `AGENTS.md` inside a template as a guide to this repository.
- **The template is checked by its own tools, not this repository's.** Biome and `pnpm check` skip `templates/default`; its own ESLint, TypeScript and Vitest check it, on a copy (see "Testing here").
- **Never leave build output in the template.** Install and run in a copy outside the repository. If you run it in place, delete `node_modules`, `.next` and `next-env.d.ts` before you finish, and check with `git diff` that `templates/default/AGENTS.md` is as you left it. `templates/default/.gitignore` ships with the app and hides most of these from Git, but they would still be copied into a person's folder.
- **The theme is generated, never edited.** Change `templates/default/DESIGN.md` and run `plumbwell design build` in `templates/default` (with the built entry point of `packages/plumbwell`); never edit between the markers. Change the neutral look itself in `packages/plumbwell/src/design/look.ts`, then write both files again with `design init`. A unit test in `packages/plumbwell` fails when either file is out of step. A font a tone names must be loaded in the layout.
- **The conventions are generated, never edited.** `templates/default/docs/conventions.md`, the `references` folder and the lines between the `plumbwell:conventions` marks of every `AGENTS.md` under `templates/default` are written by `plumbwell conventions build`, run in `templates/default` with the built entry point of `packages/plumbwell`; it writes text files only and leaves no build output. The rule files are changed in `conventions/base` and copied with `pnpm --filter plumbwell conventions:copy`. A unit test in `packages/plumbwell` fails when the copies or the built files are out of step. A rule scoped to a directory with no guide fails the build: give the directory a guide with the two marks.
- **The guides in the app are product files with a check of their own.** After a change to one, or to a folder one names, run `plumbwell guides check` in `templates/default` with the built entry point. Its rules are not this repository's: four sections, not seven.
- **Plumbwell's own skills are copied in** with `pnpm skills:copy`, after a change under `skills`.
- **A primitive is added with the shadcn command**, pinned to the version in `templates/default/package.json`, and is not edited by hand afterwards. Run it in a copy and bring the new file back.
- **Versions are exact.** After the shadcn command or `npm install <name>`, check that `templates/default/package.json` holds no range, and commit `templates/default/package-lock.json`.
- **A fresh copy needs no settings.** Every setting is optional until the change that needs it; a missing one is "not configured", in one plain sentence, and never stops a page.
- **Text that ships names no one agent's feature**, and no file under `templates/default` holds a secret or a real project's identifier.
- **Pins are moved on purpose, in a copy.** In a copy outside the repository, with telemetry off (`OPENSPEC_TELEMETRY=0`, `DISABLE_TELEMETRY=1`): install the new exact version of OpenSpec and run `openspec init` again, or run the `skills` installer at its exact version with the new full commit, `--copy`, and both the `universal` and `claude-code` agents. Replace any link a tool wrote with a copy of the folder it points to, then bring the folders, the lock file and both package files back. The commands, versions and commit in use are in `openspec/changes/add-workflow-layer/design.md`.
- **The template's skills are product files too.** A session working under `templates/default` may be offered them as if they were its own. This repository's skills are the ones in `.agents/skills/` at the root.
- **No symbolic links.** They break on Windows without developer mode. Where two agents need the same skill in two places, the files are copied and a check compares them.
- **Every table has Row Level Security and a policy; the secret key is used in one server-only file.** The specification's section 7.3 lists the rules and how each is enforced.
- **Words a person reads are plain.** The specification's section 6.4 has the voice rules for anything the agent says during setup.

## Testing here

- The check is that a fresh copy is clean with no edits and no settings: copy `templates/default` (without `node_modules` and `.next`) to a folder outside the repository, and there run `npm ci`, `npm run typecheck`, `npm run lint`, `npm test` and `npm run build`. Each must exit 0. It takes about forty seconds and needs the network, so it is not part of `pnpm check`.
- Unit tests in the template are for pure logic only, beside the file they test (`templates/default/src/lib/env.test.ts`). They ship with the app.
- After a change to a page, start the copy and look at the page at a phone's width and a desktop's. Stop the server afterwards.

- A unit test in `packages/plumbwell` runs every check of `plumbwell check`, the guides check among them, on the template as it is.

```sh
pnpm exec vitest run packages/plumbwell
pnpm skills:check
pnpm guides:check
```

## How it connects

- **Read by:** `packages/create-plumbwell`, which copies `templates/default`.
- **Ships with:** OpenSpec and Superpowers' skills, both pinned inside the app. The specification's section 7.2 says where each lives.

## When to change this guide

When a second template is added, when the template gains its own checks, or when the rule about who a template's guide is written for changes. The change that does it updates this guide in the same pull request and names it in its proposal.
