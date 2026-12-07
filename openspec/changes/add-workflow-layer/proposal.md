# Proposal: OpenSpec and Superpowers in a generated app

Tracked in: [mcande21/vibestack#24](https://github.com/mcande21/vibestack/issues/24)

## Why

A person building with an agent gets code first and an explanation never, unless something makes the agent agree on what to build before it builds (spec 2.2, 6.2). Plumbwell does not write that process; it adopts two that exist: OpenSpec for the documents and Superpowers for the conduct (decision record 0002). They have to arrive in every app already installed, pinned and pointed at this stack's rules, or the routing table in the guide points at nothing and each person's app works differently.

Design waits on: `spike-agent-surfaces` (where each agent finds skills, whether a session with the Superpowers plugin sees each skill twice, and whether naming `using-superpowers` in the guide works as well as a hook).

## What Changes

- OpenSpec is installed and initialised in the template, pinned in `package.json`, with its skills in `.agents/skills/` and a `config.yaml` carrying the stack's rules (FR-FLOW-005; spec 7.2).
- Those rules make every proposal state in plain words who can see and change each piece of data, and make every task list end with the checks. A proposal without the access section does not validate (FR-FLOW-003; spec 6.2).
- A request for new behaviour becomes a change before any code, and the agent stops for a plain yes, asked in a short summary the person can answer without reading the folder (FR-FLOW-003).
- The agent builds only from an approved change, task by task, and archives it when the person accepts the result (FR-FLOW-004).
- Superpowers' skills are installed at a pinned commit with the cross-agent `skills` installer, recorded in `skills-lock.json`, and the guide names `using-superpowers` as the first skill of every session (FR-FLOW-011; D17: all of them).
- A small fix takes a short path: no proposal ceremony, but still recorded (FR-FLOW-012).
- The first time each step happens the agent says in a sentence or two what it is, why it exists and where the file is, and does not repeat the lesson (FR-FLOW-013; spec 6.4).
- Where the two tools overlap the guide settles it: the plan lives in the change folder, and testing follows the app's own rule (spec 6.2).

Requirements covered: FR-FLOW-003, FR-FLOW-004, FR-FLOW-005, FR-FLOW-011, FR-FLOW-012, FR-FLOW-013. Phase: 1.

## Capabilities

### New Capabilities

- `workflow-layer`: how work is agreed, built and recorded in a generated app.

### Modified Capabilities

- None. It adds lines to the guide that `agent-guide` describes, inside the sections that capability names.

## Impact

- `templates/default`: `openspec/` with `config.yaml`, `.agents/skills/` (OpenSpec's and Superpowers' skills), `skills-lock.json`, `package.json`, and lines in `AGENTS.md`.
- Guides affected: `templates/AGENTS.md` (layout, and how the pinned skills are moved forward).
- Adds pinned outside files to the template. Their licences (both MIT) are recorded with the pins.

## Out of scope

- The set-up change a new app arrives with: `add-set-up-change`.
- `doctor` comparing installed skills with the lock file: `add-doctor`.
- Moving the pins forward in an existing app: `plumbwell update`, phase 2 (FR-SCAF-012).
- Supabase's and Vercel's skills, and the design tools: pinned by the changes that use them.
- The debug loop (FR-FLOW-006): phase 2.

## Needs from the owner

- Nothing.

## Open questions

- D8 (planning format): answered, OpenSpec with Superpowers.
- D17 (which Superpowers skills): answered, all of them.
- D15 (how a library entry is fetched): answered, the `skills` installer; this change uses the same installer and lock file.
- D12 (package manager of a generated app): answered, npm.
- D34: answered 7 Dec 2026 (from wave 0 research). What the `skills` installer writes, compared with the lock file by `doctor`.
- D35: answered 7 Dec 2026 (from wave 0 research). Allowed; `doctor` mentions it once.

## From wave 0 research

Findings of 4 December 2026 to design to. `docs/research/wave-0-findings.md` has the whole list; nothing here changes a requirement.

- The template also needs an entry for each pinned skill in `.claude/skills/`, the only project folder one agent documents. The guide's wording for loading a skill uses no agent's syntax (`docs/research/agent-surfaces.md`, question 1).
- Superpowers' own session-start hook exists in two of its three plugins, so the guide's first line is the only thing that works in all agents.

## Needs

- Needs: `add-agent-guides-to-template`, `spike-agent-surfaces`.
- Unblocks: `add-design-checks`, `add-set-up-change`, `add-library-foundation`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
