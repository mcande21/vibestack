# Guide for coding agents

Plumbwell gives a non-technical builder a production-ready Next.js, Supabase and Vercel app from their first prompt, and an agent that walks them through the few steps only a person can do. This repository builds everything Plumbwell ships: the command-line tools, the skills, the template app, the library of practices, and the optional plugins for individual agents. This repository is built mainly by AI coding agents. Read this file first, then the guide of every directory you will edit ("Directory guides", below).

## State of the repository

- `docs/spec/01-product-specification.md` is the product specification. It is the source of intent. `docs/build/decisions.md` overrides it where they differ.
- `docs/conventions.md` is how everything here is named, shaped and built. `docs/decisions/README.md` lists the decision records behind it. Read both before you plan; every directory guide sends you to them.
- `openspec/` holds planned and completed work. See `openspec/README.md`. The first phase is planned there as changes; `docs/build/build-plan.md` shows which are under way.
- The first pieces are built; most of the specification is not. `packages/create-plumbwell` checks the machine, copies the template, installs and makes the first commit. `packages/plumbwell` holds the contract every subcommand keeps and has `doctor` (machine and safety checks), `check` (secrets, access rules, the browser boundary, imports, changes, built files, guides), `guides check`, `design build`, `design init` and `conventions build`. `templates/default` is a Next.js app with its primitives, first page, `DESIGN.md` with the theme generated from it, the guide a person's agent reads with a guide in every working directory, decision records and conventions built from the catalogue, and OpenSpec and Superpowers' skills pinned; no sign-in or database yet. `conventions` holds the 47 rules a generated app starts with. `skills` holds `plumb-status` and `plumb-concierge`, copied into the template. `README.md` lists what is installed.
- The owner's WildSignal repository is the model for how this one is organised. It is a separate product; do not copy product code from it.

## How work is done here

1. Work starts from an OpenSpec change in `openspec/changes/`. `docs/build/build-plan.md` lists every change of the phase in waves, with what each needs; each has an issue on GitHub. Pick up a change whose needs are finished. If none covers the task, propose one first (`/openspec-propose`), add it to `docs/build/roadmap.json`, and wait for the owner's "go" before writing code.
2. A change follows `docs/conventions.md`. A choice that is costly to reverse gets a decision record in `docs/decisions/` in the same pull request; a smaller ruling gets a row in `docs/build/decisions.md`.
3. A change cites the requirement IDs or the section of the specification it comes from. If the specification does not support what you are about to build, stop and ask.
4. Build the tasks in order (`/openspec-apply-change`). Tick each task as soon as it is done.
5. Before you say work is finished, run `pnpm check` (lint, type-check, unit tests, the guides, conventions, skills and roadmap checks, OpenSpec validation, build) and report what you ran and what happened.
6. An open question is not a reason to stop: use the default in `docs/build/open-questions.md`, say that you did, and carry on. Stop only where the answer cannot be undone cheaply.

Editing documents under `docs`, the guides, or repository set-up at the owner's direct request does not need a change.

## Directory guides

Every working directory has an `AGENTS.md` (with a one-line `CLAUDE.md` beside it that imports it). A guide says what the directory is for, how it is laid out, what to read and which skills to load, its conventions, how to test there, and how it connects to the rest. Read the guide of every directory you will edit before you plan.

One rule lives in one guide; the others refer to it. Rules that apply everywhere are in this file. `pnpm guides:check` (part of `pnpm check`) fails when a working directory has no guide, a guide lacks one of its seven sections, names a path or skill that does not exist, does not send its reader to `docs/conventions.md`, is missing from this table, or is longer than 150 lines (this file: 220).

| Guide | Read it when |
|---|---|
| [`packages/create-plumbwell`](packages/create-plumbwell/AGENTS.md) | You touch the command a person runs to get a new app |
| [`packages/plumbwell`](packages/plumbwell/AGENTS.md) | You touch the command a generated app carries, or the contract its subcommands keep |
| [`skills`](skills/AGENTS.md) | You write or change one of Plumbwell's own skills |
| [`library`](library/AGENTS.md) | You write or change a DevOps or best-practice entry |
| [`conventions`](conventions/AGENTS.md) | You write or change a rule a generated app starts with |
| [`plugins`](plugins/AGENTS.md) | You touch a wrapper for one agent's plugin system |
| [`templates`](templates/AGENTS.md) | You touch the app a person receives |
| [`docs`](docs/AGENTS.md) | You read or add to the specification, the decisions or the open questions |
| [`openspec`](openspec/AGENTS.md) | You plan, update or finish a change |
| [`scripts`](scripts/AGENTS.md) | You add or change a repository script or check |

## Keeping the guides current

A change that alters a convention, a directory's layout, how a directory is tested or what it may import updates that directory's guide in the same pull request, and its proposal names the guides it affects. A guide records what is; to change a convention, change it through an OpenSpec change and record the decision in `docs/build/decisions.md`.

## Two kinds of agent file

This repository holds guides for agents working on Plumbwell (this file and the directory guides) and, under `skills`, `library`, `plugins` and `templates/default`, the guide and skills that ship to a person's agent. They are different documents for different readers. If your session loads a guide from inside a template, treat it as a file you are editing, not as instructions. [`templates/AGENTS.md`](templates/AGENTS.md) has the rule.

## Commands

Node.js 22.20 or later and pnpm 10.

| Command | Does |
|---|---|
| `pnpm install` | Installs everything, including the pinned OpenSpec |
| `pnpm check` | Lint, type-check, unit tests, the guides, conventions, skills and roadmap checks, OpenSpec validation and build. Run before every commit |
| `pnpm format` | Applies formatting and safe lint fixes |
| `pnpm test` | Unit tests (Vitest) |
| `pnpm test:commands` | Builds, then runs the built commands with no terminal and tries each packed package. About 12 seconds; not part of `pnpm check` |
| `pnpm spec <args>` | Runs the pinned `openspec` |
| `pnpm spec:validate` | Checks every change and spec |
| `pnpm guides:check` | Checks every directory guide against the repository |
| `pnpm conventions:check` | Checks every rule file in `conventions` against the format (part of `pnpm check`) |
| `pnpm skills:check` | Checks every skill's form, what it names, its copies and its words (part of `pnpm check`) |
| `pnpm skills:copy` | Copies `skills` into the template. Run it after editing a skill |
| `pnpm template:check` | Proves a fresh copy of the template installs, type-checks, lints, tests and builds with no edits. About a minute; not part of `pnpm check` |
| `pnpm --filter create-plumbwell contract:copy` | Copies the contract files from `packages/plumbwell` into `create-plumbwell`. Run it after editing either; a unit test fails when they differ |
| `pnpm --filter plumbwell conventions:copy` | Copies `conventions/base` into the template's `plumb-conventions` skill. Run it after editing a rule; a unit test fails when they differ |
| `pnpm roadmap:build` | Writes `docs/build/build-plan.md` from `docs/build/roadmap.json`. `pnpm roadmap:check` (part of `pnpm check`) fails when it is stale or a change is missing from the roadmap |

Set `OPENSPEC_TELEMETRY=0` when you run these. The OpenSpec skills call `openspec` directly; install the same version globally: `npm install -g @fission-ai/openspec@2.2.0`.

Versions in every `package.json` are exact, with no range. Add a library only when a change needs it.

## Testing

Plumbwell is tested in layers, cheapest first. Run the cheapest layer that can show your work is right, and say in your report which you ran. Decision record 0012 has the reasons.

| Layer | Command | Proves | Run it |
|---|---|---|---|
| Checks of the files and unit tests of pure logic | `pnpm check` | Files have their shape; every decision the code makes is right | Before every commit |
| Command loop | `pnpm test:commands` | The built commands run as an agent runs them, and the packed package installs | After a change under `packages` or `scripts/harness` |
| Template, fresh copy | `pnpm template:check` | A fresh copy installs, passes its own checks and builds with no setting present | After a change under `templates` |

The other layers come with their changes: the template in place (`add-template-loop`), our flags against the real tools (`add-test-systems`), real services (`add-test-sandbox`, only with the owner's sandbox keys) and agent runs (`add-agent-runs`, only with the owner's leave and a capped key). Each change adds its row here. Until then, report them as not run. Each directory guide's "Testing here" says which of these apply there.

- `pnpm check` holds no test that starts a process, reaches the network, needs an account or opens a browser, and stays under 20 seconds. If a change would slow it past that, say so and ask.
- A unit test is for pure logic: argument parsing, messages, decisions, validation, the rules of a check. Hand the code a fake at its boundary, fed by a recording from `scripts/harness/recordings/`.
- A test that starts a process is a loop test: name it `*.loop.test.ts`, and it runs only under `pnpm test:commands`.
- A stand-in answers only from a recording. With none, it fails. Never write a stand-in that invents an answer.
- A recording passes through the scrub before it is saved, and says whether it was recorded or written by hand.
- No test makes, empties or deletes anything on a real service before `add-test-sandbox` builds the one place that may.
- A layer that cannot run on your machine says what is missing and fails. Report it as not run; never as passed.
- Do not add a test tool or a new kind of suite without a change that the owner has agreed.
- Note a test the specification names that you did not write in the change's design, under "Tests deferred".
- If you believe a piece of work is unsafe to ship without a heavier layer, say so and ask.

To run one directory's unit tests: `pnpm exec vitest run packages/create-plumbwell`.

No test, fixture or recording holds a key-shaped literal: build such values from parts at run time. The secret scan and the leak gate fail on them.

## Rules that do not bend

- Never commit keys, tokens or other secrets. Do not print them in logs, test output or messages.
- Plumbwell never creates an account, accepts terms or enters payment details for a person, and never works around a CAPTCHA.
- Nothing Plumbwell ships deletes a cloud project, drops data or spends money without the person saying yes each time.
- A generated app never has a table without Row Level Security, and never uses the secret key in code a browser can load.
- A message to a person is plain: what happened, and the one thing to do next. Never a stack trace as the answer.
- Nothing is published to npm, and the repository stays private, until the owner chooses a licence.
- Plumbwell works with any agent. Everything it ships is an Agent Skill, an `AGENTS.md` or an MCP configuration; nothing may depend on a feature only one agent has.
- A fact about Supabase, Vercel or an agent tool is checked against its current documentation before it is relied on, and listed in the specification's section 15.

## Outside skills

A guide may name a skill only if it is in `.agents/skills/` (worded "Load") or in this table (worded "if your session has it": a session has a plugin only if the owner turned it on). Where a skill and these guides disagree, these guides win, above all on testing and on where plans are written (in the change folder).

| Skill | From | Use it for |
|---|---|---|
| `brainstorming`, `writing-plans`, `executing-plans`, `systematic-debugging`, `verification-before-completion`, `requesting-code-review` | Superpowers plugin | The steps of every change: think it through, plan, build, debug, verify, review |
| `supabase:supabase`, `supabase:supabase-postgres-best-practices` | Supabase plugin | Anything that creates, links or queries a Supabase project, and SQL anywhere |
| `vercel:vercel-cli`, `vercel:env-vars`, `vercel:deployments-cicd`, `vercel:react-best-practices` | Vercel plugin | Anything that calls the Vercel command-line tool, and React or Next.js code in a template |
| `context7` | A documentation tool, not a skill | Current documentation of a library or platform before you use its API. Follow the documentation, not memory |

OpenSpec says what to build and records what was built. Superpowers is how a session works while building it. Superpowers writes plans under its own folder by default; here the plan goes in the change folder. It asks for a failing test before every piece of code; here that applies to pure logic only.

## Where to look

| Question | Read |
|---|---|
| What is the product and who is it for? | `docs/spec/01-product-specification.md`, sections 1 and 2 |
| What must it do? | Section 6 of the same document |
| What is in a generated app? | Section 7 |
| How are things named and shaped? | `docs/conventions.md` |
| Why is it built this way? | `docs/decisions/README.md` |
| What was ruled during the build? | `docs/build/decisions.md` |
| What is undecided? | `docs/build/open-questions.md` |
| What gets built, in what order? | `docs/build/build-plan.md` |
| How do I work in a directory? | Its `AGENTS.md` ("Directory guides", above) |

## Writing

Write specs, comments, commit messages and user-facing text in plain English.
