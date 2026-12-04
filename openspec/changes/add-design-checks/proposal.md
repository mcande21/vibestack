# Proposal: The design checks

Tracked in: [mcande21/vibestack#28](https://github.com/mcande21/vibestack/issues/28)

## Why

A stated look does not hold by being stated. The agent drifts: a raw colour here, tiny grey text there, a card inside a card. The person cannot name these faults and should not have to. Plumbwell adopts tools that find them with fixed rules and no model, and runs them with the other checks so that a fault comes back to the agent as a fix to make, in the same form as every other check (spec 7.2, 7.5; FR-UI-006). The trial on 4 December 2026 showed the detector works (`docs/research/frontend-design-tools.md`).

## What Changes

- Impeccable pinned in a generated app at an exact version, with its telemetry off: its skill for the agent and its detector for the checks (spec 7.2).
- Vercel's `web-design-guidelines` pinned in the lock file, for the review before a deploy (spec 7.2).
- Three `plumbwell check` subcommands that report as the other checks do (FR-UI-006):
  - `DESIGN.md` is well formed, its references resolve and its colours meet contrast.
  - The detector on the source files.
  - The detector on the rendered pages, where a browser exists. Where there is none it is skipped and says so.
- Which detector rules block and which advise, set rule by rule from the spike's findings.
- The `plumb-ui` skill: use the tokens, use the primitives, where a component goes, and which design tool to use when. It restates none of the adopted skills.

Requirements covered: FR-UI-006. Phase: 1.

## Capabilities

### New Capabilities

- `design-checks`: the checks that hold a generated app to its stated look.

### Modified Capabilities

- None.

## Impact

- `packages/plumbwell`: three check subcommands, added to the registry of checks.
- `templates/default`: the pinned skills, `skills-lock.json`, the detector as an exact development dependency, its settings with telemetry off.
- `skills`: the new `plumb-ui` skill.
- Guides affected: `packages/plumbwell/AGENTS.md`, `templates/AGENTS.md`, `skills/AGENTS.md` (the first or a new skill arrives).
- Design waits on: `spike-design-tools`, for which rules block, whether the rendered scan runs in cloud environments, and whether shadcn's own tools join the pinned set.

## Out of scope

- The check frame, the fix-message form and the registry: `add-checks`.
- Running checks from Git hooks, continuous integration and the Vercel build: `add-check-runners`.
- `DESIGN.md` and `plumbwell design build`: `add-design-file`.
- The rendered checks wherever a browser exists as a Phase 2 promise (spec 14); here the rendered check runs where it can and says so where it cannot.
- Hallmark: a library entry.

## Needs from the owner

- Nothing.

## Open questions

- D4 (vendors' skills piece by piece or as bundles): answered, both; the pinned pieces are always installed.
- D10 (telemetry): answered, none for now. The detector's own telemetry is turned off.
- From wave 0 research. D38: the stock destructive colours fail contrast. Default: change them in the template.
- From wave 0 research. D39: shadcn's skill joins the pinned set, its MCP server does not. Default: yes.
- From wave 0 research. D40: text under 11 pixels on a control. Default: it advises.

## From wave 0 research

Findings of 4 December 2026 (`docs/research/design-tools.md`) to design to. Nothing here changes a requirement.

- Eight of the detector's 62 rules can block: `script-error`, `content-hidden-at-rest`, `broken-image`, `low-contrast` (at the detector's warning level only), `tiny-text`, `skipped-heading`, `text-overflow`, `text-occlusion`. The rest advise. The check decides from its own list, read from the detector's JSON, and ignores the detector's exit code and severity.
- Only `broken-image` runs without a browser. The source scan takes about a tenth of a second; the rendered scan about 1.4 seconds a page in one call, plus the time to start the app. It ran in one cloud environment; others are not tried.
- The detector does not catch a raw colour written as a Tailwind class. The scenario "A raw colour in a component" in this change's spec cannot be met by the detector; that rule is Plumbwell's own and belongs with `add-checks`. The scenario is left as written until the owner rules, and the design must say which check meets it.
- `plumb-ui` says to use the app's pinned shadcn command, never `@latest`, and that theme tokens come only from `plumbwell design build`.
- The design no longer waits on the spike for the list of rules; it still waits for the rendered scan to be tried in the other environments.

## Needs

- Needs: `add-checks`, `add-design-file`, `spike-design-tools`, `add-workflow-layer`.
- Unblocks: `verify-phase-1`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
