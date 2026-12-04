# Guide for agents: `templates`

## What this directory is for

The app a person receives. `create-vibestack` copies `templates/default` into a new folder, so every file under it is a product file: it is read by the person's agent and run on the person's machine, not here. Today it holds only a placeholder.

## Layout

- `templates/default/`: the one template. `templates/default/README.md` is a placeholder until the first change fills the folder.
- The layout the template will have is in `docs/spec/01-product-specification.md`, section 7.1.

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

- **Two audiences, kept apart.** This guide is for agents working on VibeStack. The `AGENTS.md`, `CLAUDE.md` and skills inside a template are written for the person's agent. When you edit files inside a template your session may load the template's own guide as if it were instructions for you: it is not. This guide and the root guide are.
- **The guides check skips a template's contents.** `pnpm guides:check` does not treat an `AGENTS.md` inside a template as a guide to this repository.
- **Nothing here is linted or built by this repository yet.** Biome skips `templates/default`. The template gets its own checks when it has code.
- **No symbolic links.** They break on Windows without developer mode. Where two agents need the same skill in two places, the files are copied and a check compares them.
- **Every table has Row Level Security and a policy; the secret key is used in one server-only file.** The specification's section 7.3 lists the rules and how each is enforced.
- **Words a person reads are plain.** The specification's section 6.4 has the voice rules for anything the agent says during setup.

## Testing here

- Nothing is tested yet: there is no template code. When there is, the check is that a copy of the template installs, type-checks, lints and builds with no edits.

```sh
pnpm guides:check
```

## How it connects

- **Read by:** `packages/create-vibestack`, which copies `templates/default`.
- **Ships with:** OpenSpec (set up inside the app) and, through the person's agent, Superpowers. The specification's section 7.2a says where each lives.

## When to change this guide

When a second template is added, when the template gains its own checks, or when the rule about who a template's guide is written for changes. The change that does it updates this guide in the same pull request and names it in its proposal.
