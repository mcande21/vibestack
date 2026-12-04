# Proposal: Set-up as a new app's first change

Tracked in: [mcande21/vibestack#40](https://github.com/mcande21/vibestack/issues/40)

## Why

The chores of set-up (GitHub, two databases, hosting, the first deploy) are the least rewarding part of a new app, and the person does not yet know how work is done in it. Making set-up the app's first OpenSpec change does two things at once: the chores get a list with a reason for each, and the person sees a whole change, from proposal to archive, on work with an obvious point (spec 7.5). Their first feature is then the second change, in a process they have already met. Without it, set-up is a string of commands with no record, and the first proposal the person sees is for something they care about and do not yet know how to read.

## What Changes

- A new app arrives with one OpenSpec change already proposed, `set-up-project`: getting the whole system running (FR-METH-005; spec 7.5).
- Its tasks are the set-up steps of the product specification's section 8.1, in order: GitHub, the two Supabase projects, Vercel, the first deploy to staging and production, the agent's connections to both services, and signing up in the live app as its first user and admin.
- Each task is one `plumbwell` command or one concierge step, and is ticked from what `doctor` finds, never from memory (decision record 0004).
- Its proposal says in plain words what each service is for and what it costs.
- When the last task is done the agent archives it, and `openspec/specs/` holds the app's first capabilities: how it is hosted and configured, and how accounts work.

Requirements covered: FR-METH-005. Phase: 1.

## Capabilities

### New Capabilities

- `set-up-change`: the change a new app arrives with, and how its tasks follow what is true.

### Modified Capabilities

- None.

## Impact

- `templates/default/openspec/changes/set-up-project/` (proposal, delta specs, tasks).
- `packages/plumbwell`: the list that ties each task to the `doctor` checks that prove it, and the step that ticks them.
- Guides affected: `templates/AGENTS.md` (layout) and `packages/plumbwell/AGENTS.md` (the task-to-check list is a registry; say where it is).

## Out of scope

- The set-up steps themselves: `add-setup-flow`, `add-setup-github`, `add-setup-supabase`, `add-setup-vercel`, `add-service-connections`.
- The questions about the app's look: `add-design-file`. They come before this change's tasks (spec 4.1, step 4).
- The temporary deploy: `add-temporary-deploy`. It needs no account and is not a task here.

## Needs from the owner

- Nothing to write it. Walking it through to an archive needs the owner's accounts on the three services.

## Open questions

- D7 (one database or two): answered, two from the first day; the proposal says this uses both free projects.
- D1 (how Supabase is provisioned): answered, directly.
- D10 (telemetry): none; ticking tasks sends nothing anywhere.

## Needs

- Needs: `add-workflow-layer`, `add-setup-vercel`, `add-service-connections`.
- Unblocks: `verify-phase-1`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
