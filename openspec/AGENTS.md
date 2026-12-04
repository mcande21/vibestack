# Guide for agents: `openspec`

## What this directory is for

Planned and finished work, in OpenSpec 2.2. A change folder says what to build and why; once it is built and accepted it is archived and its requirements join the built specs. Every piece of work on a package or a template starts here.

## Layout

- `openspec/changes/`: one folder per open change, holding `.openspec.yaml`, `proposal.md`, its delta specs, `design.md` and `tasks.md`. Archived changes move to an `archive` folder inside it.
- `openspec/specs/`: behaviour that is built and archived, one folder per capability. Only archiving writes here. It is empty today.
- `openspec/templates/`: starting points for `proposal.md` and `tasks.md`.
- `openspec/config.yaml`: the project context and the rules every artifact follows.
- `openspec/README.md`: what OpenSpec is and how it is used here.

## Before you work here

- `docs/conventions.md`: the names, the shape of the code and the habits that apply everywhere.
- `docs/decisions/README.md`: record 0002.
- `openspec/config.yaml`: read its `context` and `rules` before writing any artifact.
- `docs/build/build-plan.md`: every change in waves, what each needs and what it unblocks. Start nothing whose needs are not finished.
- `docs/build/decisions.md` and `docs/build/open-questions.md`.

### Skills

- `openspec-propose`: Load it to propose a change when none covers the task.
- `openspec-explore`: Load it to think a change through before deciding.
- `openspec-apply-change`: Load it to work through a change's tasks.
- `openspec-update-change`: Load it to revise a change's plan and keep its files consistent.
- `openspec-archive-change`: Load it to finish a change the owner has accepted.
- `openspec`: Load it when unsure which OpenSpec step comes next.
- `brainstorming`: if your session has it, with `openspec-explore` when thinking a change through with the owner.
- `writing-plans`: if your session has it, to break a change's tasks into steps; the plan goes in the change folder.

## Conventions

- **No work without a change.** If none covers the task, propose one and wait for the owner's "go" before writing code.
- **A requirement cites its source** in brackets at the end of its description: an FR- ID and specification section, or an owner's decision with its date.
- **Delta format.** A spec file has `## ADDED Requirements` or `## MODIFIED Requirements`, then `### Requirement:` and `#### Scenario:` with GIVEN, WHEN and THEN. A new capability states its purpose.
- **A design states the contract other changes rely on**: command names, flags, exit codes, JSON shapes, file paths in a generated app.
- **A proposal names the guides it affects** (root guide, "Keeping the guides current").
- **Tick each task as soon as it is done**, and correct the design when the code turns out differently.
- **Every change is in the roadmap.** A new change gets an entry in `docs/build/roadmap.json` with what it needs; `pnpm roadmap:build` rewrites the plan and `pnpm roadmap:issues` makes its issue on GitHub. Its proposal carries a "Tracked in" line with the issue and ends with a "Needs" section. `pnpm roadmap:check` fails on a change the roadmap does not list.
- **Research is a change too**, named `spike-` or `research-`, with `skip_specs: true` in its `.openspec.yaml` and no delta specs: it ships nothing. Its findings go to `docs/research/`, and it corrects the changes it feeds.
- **A design that waits on research is not written early.** The proposal says "Design waits on" and the first task reads the findings.
- **Archived folders are not edited.**

## Testing here

```sh
OPENSPEC_TELEMETRY=0 pnpm spec validate <name> --strict
OPENSPEC_TELEMETRY=0 pnpm spec:validate
```

- The first checks one change; the second checks every change and spec and is part of `pnpm check`. Nothing else is tested: these are documents.

## How it connects

- **Upstream:** `docs/spec` (the source of intent) and `docs/build/decisions.md`.
- **Downstream:** `packages` and `templates` are built from changes here.
- **Also a product part:** Plumbwell sets OpenSpec up inside every generated app. What works and what grates here is evidence for that set-up.

## When to change this guide

When the OpenSpec version, the shape of a change folder or the rules in `openspec/config.yaml` change, or when the fleet workflow starts. The change that does it updates this guide in the same pull request and names it in its proposal.
