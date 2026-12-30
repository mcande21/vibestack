# Plumbwell

A command-line tool and a set of in-repo agent files that give a non-technical builder a production-ready Next.js, Supabase and Vercel app from their first prompt, with an agent that walks them through the few steps only a person can do.

This repository is built mainly by AI coding agents, working from a written specification through [OpenSpec](openspec/README.md).

## Status

The repository holds the product specification, the OpenSpec set-up, the guides for agents and a skeleton of the command-line tool. The first pieces are built: the scaffolder, the template app, `doctor` and the rule catalogue. [`docs/build/build-plan.md`](docs/build/build-plan.md) lays out the first phase as changes in `openspec/changes/`, each with an issue on GitHub; [`docs/build/open-questions.md`](docs/build/open-questions.md) lists what is waiting on the owner.

## Where things are

| Path | Contents |
|---|---|
| [`docs/spec/`](docs/README.md) | The product specification: what Plumbwell is, for whom, and how it is built |
| [`docs/conventions.md`](docs/conventions.md) | How everything here is named, shaped and built |
| [`docs/decisions/`](docs/decisions/README.md) | Decision records: the choices that are costly to reverse, with their reasons |
| [`docs/build/`](docs/build/decisions.md) | Rulings, open questions and the draft build plan |
| [`openspec/`](openspec/README.md) | Planned work (`changes/`) and built behaviour (`specs/`) |
| [`AGENTS.md`](AGENTS.md) | The guide every coding agent reads first |
| `packages/create-plumbwell/` | The command a person runs to get a new app |
| `packages/plumbwell/` | The command a generated app carries; today `doctor`, `check`, `guides check`, the design commands and `conventions build` |
| `skills/` | Plumbwell's own skills, written once and copied into the template and plugins |
| `library/` | DevOps and best-practice entries a person adds when they need one |
| `plugins/` | Optional wrappers for agents that have a plugin system |
| `templates/default/` | The app a person receives, with its own agent files |
| `scripts/` | Repository checks |

## Getting started

You need Node.js 22.20 or later and pnpm 10.

```
pnpm install
pnpm check        # lint, type-check, unit tests, guides check, OpenSpec validation, build
pnpm test:commands # the built commands run as an agent runs them, and each packed package
```

## What is installed

| Layer | Installed |
|---|---|
| Language and workspace | TypeScript 7.0, pnpm workspaces |
| Tests | Vitest 5.1: unit tests of pure logic in `pnpm check`; the built commands in `pnpm test:commands` |
| Lint and format | Biome 2.6 |
| Specification workflow | OpenSpec 2.2, pinned, with its skills in `.agents/skills/` |
| Continuous integration | GitHub Actions: the checks above, a secret scan and a dependency audit |

Not installed yet, on purpose. Each is added by the OpenSpec change that first needs it:

- Everything inside the template: Next.js, Tailwind CSS, shadcn/ui, the Supabase client.
- The Supabase and Vercel command-line tools the provisioning steps will call.
- A prompt library and anything else the command-line tool might want at run time.

## How work is done

1. Every change to a package or a template starts as an OpenSpec change that the owner has read.
2. An agent builds the tasks in order and runs `pnpm check`.
3. When the owner accepts the result the change is archived, which moves its requirements into `openspec/specs/`.

[`AGENTS.md`](AGENTS.md) has the rules. [`openspec/README.md`](openspec/README.md) explains OpenSpec and why it is used here.
