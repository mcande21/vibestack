# OpenSpec in this repository

Plumbwell is built mainly by AI coding agents. OpenSpec is how the owner and the agents agree
on what to build before any code is written, and how that agreement stays true as the code
changes. Plumbwell also sets OpenSpec up in every app it generates, so working this way here is
also how we learn what to ship.

## What OpenSpec is

[OpenSpec](https://github.com/Fission-AI/OpenSpec) is an open-source (MIT) tool for spec-driven
development: a folder of Markdown files, a command-line tool that checks them, and a set of
skills that teach a coding agent the workflow.

- `openspec/specs/` says how the system behaves today, as requirements with testable scenarios.
  One folder per capability. It starts empty: nothing is built.
- `openspec/changes/<name>/` holds one planned change: a proposal (why), spec updates (what), a
  design (how) and a task list.

A change is proposed, read by the owner, built, then archived. Archiving merges its spec
updates into `openspec/specs/` and moves the change to `openspec/changes/archive/`.

## How it fits with `docs/spec/`

| Place | Holds | Changes when |
|---|---|---|
| `docs/spec/` | The product intent: what Plumbwell is, for whom, and why | The owner changes the product |
| `openspec/changes/` | Planned work, each piece citing the requirement IDs it builds | Work is proposed |
| `openspec/specs/` | Behaviour that has been built | A change is archived |

## Set-up

The version is pinned in the root `package.json`, so `pnpm install` is enough:

```
pnpm spec list
pnpm spec:validate
```

The agent skills call `openspec` directly, so also install the same version globally:

```
npm install -g @fission-ai/openspec@2.2.0
```

The tool collects anonymous usage statistics. To opt out, set `OPENSPEC_TELEMETRY=0`.

## Daily use

In Claude Code the skills are slash commands. Other agents read the same skills from
`.agents/skills/`.

| Step | In an agent | On the command line |
|---|---|---|
| Think a problem through before deciding | `/openspec-explore` | None; it is a conversation |
| Plan a change | `/openspec-propose "what to build"` | `openspec new change <name>` |
| Revise a plan | `/openspec-update-change` | Edit the files, then `openspec validate <name>` |
| Build the tasks | `/openspec-apply-change <name>` | `openspec instructions apply --change <name>` |
| Finish and merge into the specs | `/openspec-archive-change <name>` | `openspec archive <name>` |
| Check the files | | `pnpm spec:validate` |

The rule here: no change to a package or a template without an OpenSpec change the owner has
read. `openspec/templates/` holds a starting point for a proposal and a task list, and
`openspec/config.yaml` holds the rules every artifact follows.
