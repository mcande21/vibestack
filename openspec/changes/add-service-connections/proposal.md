# Proposal: The agent connected to Supabase and Vercel

Tracked in: [mcande21/vibestack#36](https://github.com/mcande21/vibestack/issues/36)

## Why

An agent that can read the database's schema, a build's log and a deploy's status fixes its own mistakes; one that cannot asks the person to copy errors out of a dashboard. Supabase and Vercel each publish an MCP server for this. Pointed at a whole account, such a connection lets content the agent reads steer it towards other projects or real data. So the connection is set up for the person, and scoped: this project only, writing allowed against development, reading only against production (spec 8.5, 11.3).

## What Changes

- The last step of `plumbwell setup`, added to its registry (spec 8.1, step 12): the Supabase and Vercel MCP servers registered for each agent found, scoped to this app (FR-SCAF-011).
- The configuration ships in the app in each supported agent's published format. Where an agent keeps it outside the repository, set-up gives the one step that registers it (spec 8.5).
- The Supabase connection is limited to this app's projects by their identity, with account-level tools off. The development project may be written to; the production project is read-only.
- The agent runs each server's sign-in its own way. The configuration holds no key or token (decision record 0011).
- The `doctor` check "service connections registered" is what the step uses to tell whether it is done (spec 5.4).

Requirements covered: FR-SCAF-011. Phase: 1.

Design waits on: `spike-agent-surfaces` (where each agent reads a project's MCP configuration, and whether a server can be scoped to one project there).

## Capabilities

### New Capabilities

- `service-connections`: how a generated app's agent is connected to the app's own Supabase projects and Vercel project, and to nothing else.

### Modified Capabilities

- None.

## Impact

- `packages/plumbwell`: the step and the pure function that writes each agent's configuration.
- `templates/default`: the configuration files, with a placeholder where the project's identity goes.
- Guides affected: `packages/plumbwell/AGENTS.md` (the step); `templates/AGENTS.md` (the configuration files are generated from one source and never edited by hand).

## Out of scope

- The vendors' bundled plugins, offered as well (D4). They are a convenience on top; the pinned configuration here is what must always work.
- Hooks (`add-agent-hooks`) and skills (`add-workflow-layer`).
- Connections for any other service. A library entry brings its own (`add-library-foundation`).

## Needs from the owner

- A session in each supported agent to see the connection work after set-up.

## Open questions

- D4 (pieces or vendors' bundles): answered, both: pinned pieces always, bundles offered as well. This change builds the pinned pieces.
- D18 (which agent gets a plugin first): answered, none. Nothing here depends on one agent.
- D21: answered 7 Dec 2026 (from wave 0 research). The specification's list of agents stands; the third is checked by hand before anything is built for it.

## From wave 0 research

Findings of 4 December 2026 to design to. `docs/research/wave-0-findings.md` has the whole list; nothing here changes a requirement.

- Every supported agent now has a project-level MCP file; one is TOML in a folder the project must be trusted for, the others JSON. Vercel's MCP server has no token road; Supabase's has one (`docs/research/agent-surfaces.md`, question 5; `docs/research/cloud-agents.md`).

## Needs

- Needs: `add-setup-flow`, `spike-agent-surfaces`, `add-setup-supabase`.
- Unblocks: `add-set-up-change`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
