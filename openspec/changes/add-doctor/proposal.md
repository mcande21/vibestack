# Proposal: plumbwell doctor and the status skill

Tracked in: [mcande21/vibestack#18](https://github.com/mcande21/vibestack/issues/18)

## Why

Stored state such as "signed in to Supabase: done" goes stale: tokens expire, projects pause, someone else opens the repository on another machine (spec 5.3; decision record 0004). An agent that trusts it starts from something false. So what can be checked is checked: `plumbwell doctor` works out what is true now, and every session starts from it (spec 5.4, 5.5). Set-up, the concierge and the set-up change all read its answer, so it comes before them.

## What Changes

- `plumbwell doctor`: a list of checks run in dependency order. Each has an id, a plain label, a status (`ok`, `todo_auto`, `todo_human` or `warn`) and a next step; the result names the single next step overall (spec 5.4).
- `--quick` skips every network call, so that it adds well under a second at the start of a session; `--only <id>` runs one check and what it depends on (spec 5.2, 5.5).
- A registry of checks, one line each, so that a later change adds a check by adding a line (conventions, section 3).
- The checks that can be true before set-up exists: the machine group, "inside a Plumbwell project", and the safety group (`.env*` ignored by Git, no secret under a `NEXT_PUBLIC_` name). The other groups of the specification's table are added by the changes that build what they check.
- The two state files and what may go in each: `.plumbwell/project.json` (committed, no secret) and `.plumbwell/local.json` (ignored by Git) (spec 5.3).
- The `plumb-status` skill: it runs `doctor` and shows the result as a checklist with the single next step (FR-FLOW-002).

Requirements covered: FR-FLOW-002. Phase: 1.

## Capabilities

### New Capabilities

- `doctor`: working out what is true about an app, its machine and its services now, and saying the one thing to do next.

### Modified Capabilities

- None.

## Impact

- `packages/plumbwell`: the `doctor` command, the registry of checks, the first checks, the readers of the two state files.
- `skills/plumb-status`: the first skill in `skills`.
- Guides affected: `packages/plumbwell/AGENTS.md` (layout, the registry of checks, how a check is added); `skills/AGENTS.md` (its "When to change this guide" names the first skill being added).

## Out of scope

- The account, cloud, wiring, database and agent groups of the table in the specification, section 5.4. Each is added by the change that builds what it checks: `add-setup-github`, `add-setup-supabase`, `add-setup-vercel`, `add-service-connections`, `add-checks`, `add-owned-files`.
- The full secret scan (`add-checks`); `doctor` here only checks names and Git's ignore rules.
- The instruction that opens the generated `AGENTS.md` and runs `doctor` at the start of a session (`add-agent-guides-to-template`), and the hook that does it sooner (`add-agent-hooks`).
- Copying the skill into the template. `add-workflow-layer` builds the way skills reach an app.

## Needs from the owner

- Nothing.

## Open questions

- D6 (prefix of Plumbwell's own skills): answered, `plumb-`. The skill is `plumb-status`.
- D34 and D35: answered 7 Dec 2026 (from wave 0 research). D34: what the `skills` installer writes, compared with the lock file by `doctor`. D35: allowed; `doctor` mentions it once.

## From wave 0 research

Findings of 4 December 2026 to design to. `docs/research/wave-0-findings.md` has the whole list; nothing here changes a requirement.

- The network check uses the host list in `docs/research/cloud-agents.md`, question 3, leaves telemetry hosts out, and tells a blocked host from a missing one: two of the three agents block the Supabase and Vercel hosts by default.
- Where it compares skills with the lock file, it compares `.claude/skills/` as well as `.agents/skills/` (`docs/research/agent-surfaces.md`).
- A setting of Vercel's secret type cannot be read back; "never crossed" is checked on public values and by asking the running app (`docs/research/vercel-release.md`).

## Needs

- Needs: `add-runtime-cli`.
- Unblocks: `add-skill-checks`, `add-secret-capture`, `add-agent-hooks`, `add-setup-flow`, `add-concierge`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
