# Build plan

<!-- Generated from docs/build/roadmap.json by `pnpm roadmap:build`. Edit that file, not this one. -->

Phase 1: from a pasted line to a shipped change. Every row is an OpenSpec change in `openspec/changes/` and an issue on GitHub.
The product specification's section 14 says what the phase must reach; this file says in what order.

## How to read it

- **A wave** is everything that can be built at the same time: an item is in the first wave where all it needs is done. Wave 0 needs nothing.
- **Needs** is a hard dependency: the item cannot start before those are finished and merged.
- **Touches** is where the work lands. Two items in one wave that touch the same folder can still be built together, but their pull requests will meet; merge one before finishing the other.
- **Research** items ship nothing. Each ends in a written answer under `docs/research/` and, where the owner must choose, a question for the owner.
- An item is picked up by assigning its issue. It is finished when its change is archived and its issue closed.

## Status

47 items: 10 research, 36 changes, 1 closing walk-through. 0 finished.

The longest chain, which sets how long the phase takes: `add-runtime-cli` → `add-doctor` → `add-setup-flow` → `add-setup-github` → `add-setup-vercel` → `add-ship-and-undo` → `verify-phase-1`.

## Wave 0

| Item | Issue | Track | What it does | Requirements | Needs | Unblocks | Touches |
|---|---|---|---|---|---|---|---|
| `spike-cloud-agents` | [#1](https://github.com/mcande21/vibestack/issues/1) | research | Find out what each cloud agent allows | Spec 9.2; spec 12.4, spikes 1 and 4 |  | `add-assessment`, `add-temporary-deploy`, `add-secret-capture`, `add-setup-flow` | `docs/research` |
| `spike-agent-surfaces` | [#2](https://github.com/mcande21/vibestack/issues/2) | research | Find out how each agent finds skills and runs hooks | Spec 9.1; spec 12.4, spikes 2, 8 and 9 |  | `add-workflow-layer`, `add-agent-hooks`, `add-service-connections` | `docs/research` |
| `spike-supabase-automation` | [#3](https://github.com/mcande21/vibestack/issues/3) | research | Find out what Supabase set-up can be done with no Docker and no dashboard | Spec 8.1, 8.2; spec 12.4, spikes 3, 5, 7 and 10 |  | `add-auth-and-starter-schema`, `add-checks`, `add-setup-supabase` | `docs/research` |
| `spike-vercel-release` | [#4](https://github.com/mcande21/vibestack/issues/4) | research | Find out how staging, production and undo work on Vercel's free plan | Spec 8.4; spec 12.4, spikes 6, 11 and 14 |  | `add-check-runners`, `add-setup-vercel` | `docs/research` |
| `spike-design-tools` | [#5](https://github.com/mcande21/vibestack/issues/5) | research | Find out which design rules block, and what shadcn's own tools add | Spec 7.5; spec 12.4, spikes 12 and 13 |  | `add-design-checks` | `docs/research` |
| `research-test-command-loop` | [#6](https://github.com/mcande21/vibestack/issues/6) | research | Testing research: a fast loop for the commands | Spec 12.2; owner's request, 4 December 2026 |  | `research-test-architecture` | `docs/research` |
| `research-test-app-loop` | [#7](https://github.com/mcande21/vibestack/issues/7) | research | Testing research: a fast loop for the template app | Spec 12.2; owner's request, 4 December 2026 |  | `research-test-architecture` | `docs/research` |
| `research-test-cloud-sandbox` | [#8](https://github.com/mcande21/vibestack/issues/8) | research | Testing research: a standing sandbox of real accounts | Spec 12.2; owner's request, 4 December 2026 |  | `research-test-architecture` | `docs/research` |
| `research-test-agent-runs` | [#9](https://github.com/mcande21/vibestack/issues/9) | research | Testing research: checking what an agent does with what we ship | Spec 12.1, 12.2; owner's request, 4 December 2026 |  | `research-test-architecture`, `add-agent-runs` | `docs/research` |
| `add-template-app` | [#11](https://github.com/mcande21/vibestack/issues/11) | template | The template app | FR-SCAF-003 |  | `add-test-harness`, `add-scaffold-command`, `add-design-file`, `add-auth-and-starter-schema`, `add-agent-guides-to-template` | `templates/default` |
| `add-runtime-cli` | [#12](https://github.com/mcande21/vibestack/issues/12) | commands | The plumbwell command and the agent contract | Spec 5.1, 5.2 |  | `add-test-harness`, `add-scaffold-command`, `add-doctor`, `add-secret-capture`, `add-design-file`, `add-conventions-build` | `packages/plumbwell` |
| `add-conventions-catalogue` | [#13](https://github.com/mcande21/vibestack/issues/13) | method | The catalogue of rules | FR-METH-001 |  | `add-conventions-build` | `conventions`, `scripts` |

## Wave 1

| Item | Issue | Track | What it does | Requirements | Needs | Unblocks | Touches |
|---|---|---|---|---|---|---|---|
| `research-test-architecture` | [#10](https://github.com/mcande21/vibestack/issues/10) | research | Testing research: the layers, and what runs when | Spec 12.2; owner's request, 4 December 2026 | `research-test-command-loop`, `research-test-app-loop`, `research-test-cloud-sandbox`, `research-test-agent-runs` | `add-test-harness` | `docs/research`, `docs/decisions` |
| `add-scaffold-command` | [#15](https://github.com/mcande21/vibestack/issues/15) | commands | create-plumbwell makes a running app | FR-SCAF-001, FR-SCAF-002 | `add-template-app`, `add-runtime-cli` | `add-assessment`, `add-temporary-deploy`, `add-owned-files` | `packages/create-plumbwell` |
| `add-doctor` | [#18](https://github.com/mcande21/vibestack/issues/18) | commands | plumbwell doctor and the status skill | FR-FLOW-002 | `add-runtime-cli` | `add-skill-checks`, `add-secret-capture`, `add-agent-hooks`, `add-setup-flow`, `add-concierge` | `packages/plumbwell`, `skills` |
| `add-design-file` | [#20](https://github.com/mcande21/vibestack/issues/20) | template | DESIGN.md and the theme made from it | FR-UI-002, FR-UI-003 | `add-template-app`, `add-runtime-cli` | `add-app-shell`, `add-design-checks` | `templates/default`, `packages/plumbwell` |
| `add-auth-and-starter-schema` | [#21](https://github.com/mcande21/vibestack/issues/21) | template | Sign-in and the first table | FR-SCAF-006, FR-SCAF-007 | `add-template-app`, `spike-supabase-automation` | `add-template-loop`, `add-app-shell`, `add-setup-supabase` | `templates/default` |
| `add-agent-guides-to-template` | [#23](https://github.com/mcande21/vibestack/issues/23) | agent | The guide a person's agent reads | FR-FLOW-001, FR-FLOW-010 | `add-template-app` | `add-skill-checks`, `add-agent-runs`, `add-workflow-layer`, `add-conventions-build`, `add-ship-and-undo` | `templates/default` |

## Wave 2

| Item | Issue | Track | What it does | Requirements | Needs | Unblocks | Touches |
|---|---|---|---|---|---|---|---|
| `add-test-harness` | [#14](https://github.com/mcande21/vibestack/issues/14) | commands | The test harness: shared pieces and the command loop | Spec 12.2; decision record 0012 (proposed) | `research-test-architecture`, `add-template-app`, `add-runtime-cli` | `add-template-loop`, `add-skill-checks`, `add-test-systems`, `add-test-sandbox`, `add-agent-runs`, `verify-phase-1` | `scripts`, `packages` |
| `add-assessment` | [#16](https://github.com/mcande21/vibestack/issues/16) | commands | The assessment of where the agent is | FR-SCAF-013 | `add-scaffold-command`, `spike-cloud-agents` | `verify-phase-1` | `packages/create-plumbwell` |
| `add-temporary-deploy` | [#17](https://github.com/mcande21/vibestack/issues/17) | commands | A live address before any sign-up | FR-SCAF-010 | `add-scaffold-command`, `spike-cloud-agents` | `verify-phase-1` | `packages/create-plumbwell` |
| `add-secret-capture` | [#19](https://github.com/mcande21/vibestack/issues/19) | commands | Secrets: named, checked, never read out | FR-CONC-002, FR-CONC-003 | `add-runtime-cli`, `spike-cloud-agents`, `add-doctor` | `add-library-foundation` | `packages/plumbwell`, `skills` |
| `add-app-shell` | [#22](https://github.com/mcande21/vibestack/issues/22) | template | The app shell | FR-UI-001, FR-UI-004, FR-UI-005, FR-UI-007 | `add-auth-and-starter-schema`, `add-design-file` | `verify-phase-1` | `templates/default` |
| `add-workflow-layer` | [#24](https://github.com/mcande21/vibestack/issues/24) | agent | OpenSpec and Superpowers in a generated app | FR-FLOW-003, FR-FLOW-004, FR-FLOW-005, FR-FLOW-011, FR-FLOW-012, FR-FLOW-013 | `add-agent-guides-to-template`, `spike-agent-surfaces` | `add-design-checks`, `add-set-up-change`, `add-library-foundation` | `templates/default` |
| `add-conventions-build` | [#25](https://github.com/mcande21/vibestack/issues/25) | method | plumbwell conventions build | FR-METH-007 | `add-conventions-catalogue`, `add-runtime-cli`, `add-agent-guides-to-template` | `add-method-to-template`, `add-checks` | `packages/plumbwell`, `templates/default` |
| `add-setup-flow` | [#32](https://github.com/mcande21/vibestack/issues/32) | setup | plumbwell setup: the frame | FR-SCAF-004, FR-SCAF-014 | `add-doctor`, `spike-cloud-agents` | `add-test-sandbox`, `add-setup-github`, `add-setup-supabase`, `add-service-connections`, `add-error-catalogue` | `packages/plumbwell` |
| `add-concierge` | [#38](https://github.com/mcande21/vibestack/issues/38) | agent | The concierge | FR-CONC-001, FR-CONC-007 | `add-doctor` | `add-agent-runs`, `add-error-catalogue`, `add-library-foundation` | `skills` |

## Wave 3

| Item | Issue | Track | What it does | Requirements | Needs | Unblocks | Touches |
|---|---|---|---|---|---|---|---|
| `add-template-loop` | [#43](https://github.com/mcande21/vibestack/issues/43) | template | A fast loop for the template, in place | Spec 12.2; decision record 0012 (proposed); D25, D42 | `add-test-harness`, `add-auth-and-starter-schema` |  | `scripts`, `templates` |
| `add-skill-checks` | [#44](https://github.com/mcande21/vibestack/issues/44) | agent | Check every skill's file before every commit | Spec 12.2; decision record 0012 (proposed); spec 6.2, 9.1 | `add-test-harness`, `add-doctor`, `add-agent-guides-to-template` |  | `scripts`, `skills` |
| `add-test-systems` | [#45](https://github.com/mcande21/vibestack/issues/45) | commands | The command loop on Windows and macOS, and a check against the real tools | Spec 12.2; decision record 0012 (proposed); spec 9.3; D43 | `add-test-harness` |  | `scripts` |
| `add-test-sandbox` | [#46](https://github.com/mcande21/vibestack/issues/46) | setup | A sandbox of real accounts for trying set-up | Spec 12.2; decision record 0012 (proposed); spec 11.2; D46 | `add-test-harness`, `add-setup-flow` |  | `scripts` |
| `add-agent-runs` | [#47](https://github.com/mcande21/vibestack/issues/47) | agent | Run an agent on what we ship, and score what it did | Spec 12.2; decision record 0012 (proposed); spec 12.1; D47, D48 | `add-test-harness`, `research-test-agent-runs`, `add-agent-guides-to-template`, `add-concierge` |  | `scripts`, `skills` |
| `add-method-to-template` | [#26](https://github.com/mcande21/vibestack/issues/26) | method | Decision records and directory guides in a generated app | FR-METH-002, FR-METH-003 | `add-conventions-build` | `verify-phase-1` | `packages/plumbwell`, `templates/default` |
| `add-checks` | [#27](https://github.com/mcande21/vibestack/issues/27) | method | plumbwell check and its fix messages | FR-METH-004, FR-METH-008, FR-FLOW-007 | `add-conventions-build`, `spike-supabase-automation` | `add-design-checks`, `add-check-runners`, `add-agent-hooks`, `add-owned-files` | `packages/plumbwell` |
| `add-setup-github` | [#33](https://github.com/mcande21/vibestack/issues/33) | setup | Set-up: GitHub | FR-SCAF-009 | `add-setup-flow` | `add-setup-vercel` | `packages/plumbwell` |
| `add-setup-supabase` | [#34](https://github.com/mcande21/vibestack/issues/34) | setup | Set-up: two Supabase projects | FR-SCAF-015 | `add-setup-flow`, `add-auth-and-starter-schema`, `spike-supabase-automation` | `add-setup-vercel`, `add-service-connections` | `packages/plumbwell` |
| `add-error-catalogue` | [#39](https://github.com/mcande21/vibestack/issues/39) | agent | Known limits and failures, in plain words | FR-CONC-005, FR-CONC-006 | `add-concierge`, `add-setup-flow` | `verify-phase-1` | `packages/plumbwell`, `skills` |
| `add-library-foundation` | [#41](https://github.com/mcande21/vibestack/issues/41) | agent | The library's shape, and connecting a service | FR-CONC-004 | `add-workflow-layer`, `add-secret-capture`, `add-concierge` | `verify-phase-1` | `library`, `packages/plumbwell`, `scripts`, `templates/default` |

## Wave 4

| Item | Issue | Track | What it does | Requirements | Needs | Unblocks | Touches |
|---|---|---|---|---|---|---|---|
| `add-design-checks` | [#28](https://github.com/mcande21/vibestack/issues/28) | method | The design checks | FR-UI-006 | `add-checks`, `add-design-file`, `spike-design-tools`, `add-workflow-layer` | `verify-phase-1` | `packages/plumbwell`, `templates/default`, `skills` |
| `add-check-runners` | [#29](https://github.com/mcande21/vibestack/issues/29) | method | Where the checks run: Git hooks, continuous integration, the Vercel build | FR-METH-009 | `add-checks`, `spike-vercel-release` | `add-ship-and-undo` | `packages/plumbwell`, `templates/default` |
| `add-agent-hooks` | [#30](https://github.com/mcande21/vibestack/issues/30) | method | Hooks for each agent, and the guard on destructive commands | FR-METH-010 | `add-checks`, `spike-agent-surfaces`, `add-doctor` | `verify-phase-1` | `packages/plumbwell`, `templates/default` |
| `add-owned-files` | [#31](https://github.com/mcande21/vibestack/issues/31) | method | Which files are Plumbwell's | Spec 7.7 | `add-checks`, `add-scaffold-command` | `verify-phase-1` | `packages/plumbwell`, `templates/default`, `packages/create-plumbwell` |
| `add-setup-vercel` | [#35](https://github.com/mcande21/vibestack/issues/35) | setup | Set-up: Vercel, settings per environment and the first deploy | FR-SCAF-005, FR-SCAF-008 | `add-setup-github`, `add-setup-supabase`, `spike-vercel-release` | `add-ship-and-undo`, `add-set-up-change` | `packages/plumbwell` |
| `add-service-connections` | [#36](https://github.com/mcande21/vibestack/issues/36) | setup | The agent connected to Supabase and Vercel | FR-SCAF-011 | `add-setup-flow`, `spike-agent-surfaces`, `add-setup-supabase` | `add-set-up-change` | `packages/plumbwell`, `templates/default` |

## Wave 5

| Item | Issue | Track | What it does | Requirements | Needs | Unblocks | Touches |
|---|---|---|---|---|---|---|---|
| `add-ship-and-undo` | [#37](https://github.com/mcande21/vibestack/issues/37) | setup | Merge when green, ship it, and undo | FR-SHIP-001, FR-SHIP-002, FR-SHIP-003, FR-SHIP-004, FR-FLOW-008, FR-FLOW-009 | `add-setup-vercel`, `add-check-runners`, `add-agent-guides-to-template` | `verify-phase-1` | `packages/plumbwell`, `skills` |
| `add-set-up-change` | [#40](https://github.com/mcande21/vibestack/issues/40) | agent | Set-up as a new app's first change | FR-METH-005 | `add-workflow-layer`, `add-setup-vercel`, `add-service-connections` | `verify-phase-1` | `templates/default`, `packages/plumbwell` |

## Wave 6

| Item | Issue | Track | What it does | Requirements | Needs | Unblocks | Touches |
|---|---|---|---|---|---|---|---|
| `verify-phase-1` | [#42](https://github.com/mcande21/vibestack/issues/42) | gate | Walk through the first phase's exit criteria | Spec 14, Phase 1 exit criteria | `add-app-shell`, `add-assessment`, `add-temporary-deploy`, `add-method-to-template`, `add-design-checks`, `add-agent-hooks`, `add-owned-files`, `add-ship-and-undo`, `add-error-catalogue`, `add-set-up-change`, `add-library-foundation`, `add-test-harness` |  | `docs/build` |

## What needs what

```mermaid
flowchart LR
  subgraph research["Research"]
    spike-cloud-agents
    spike-agent-surfaces
    spike-supabase-automation
    spike-vercel-release
    spike-design-tools
    research-test-command-loop
    research-test-app-loop
    research-test-cloud-sandbox
    research-test-agent-runs
    research-test-architecture
  end
  subgraph template["The app a person receives"]
    add-template-app
    add-template-loop
    add-design-file
    add-auth-and-starter-schema
    add-app-shell
  end
  subgraph commands["The two commands"]
    add-runtime-cli
    add-test-harness
    add-test-systems
    add-scaffold-command
    add-assessment
    add-temporary-deploy
    add-doctor
    add-secret-capture
  end
  subgraph method["Rules, checks and hooks"]
    add-conventions-catalogue
    add-conventions-build
    add-method-to-template
    add-checks
    add-design-checks
    add-check-runners
    add-agent-hooks
    add-owned-files
  end
  subgraph setup["Set-up and release"]
    add-test-sandbox
    add-setup-flow
    add-setup-github
    add-setup-supabase
    add-setup-vercel
    add-service-connections
    add-ship-and-undo
  end
  subgraph agent["What the person's agent reads"]
    add-skill-checks
    add-agent-runs
    add-agent-guides-to-template
    add-workflow-layer
    add-concierge
    add-error-catalogue
    add-set-up-change
    add-library-foundation
  end
  subgraph gate["The walk-through that ends the phase"]
    verify-phase-1
  end
  research-test-command-loop --> research-test-architecture
  research-test-app-loop --> research-test-architecture
  research-test-cloud-sandbox --> research-test-architecture
  research-test-agent-runs --> research-test-architecture
  research-test-architecture --> add-test-harness
  add-template-app --> add-test-harness
  add-runtime-cli --> add-test-harness
  add-test-harness --> add-template-loop
  add-auth-and-starter-schema --> add-template-loop
  add-test-harness --> add-skill-checks
  add-doctor --> add-skill-checks
  add-agent-guides-to-template --> add-skill-checks
  add-test-harness --> add-test-systems
  add-test-harness --> add-test-sandbox
  add-setup-flow --> add-test-sandbox
  add-test-harness --> add-agent-runs
  research-test-agent-runs --> add-agent-runs
  add-agent-guides-to-template --> add-agent-runs
  add-concierge --> add-agent-runs
  add-template-app --> add-scaffold-command
  add-runtime-cli --> add-scaffold-command
  add-scaffold-command --> add-assessment
  spike-cloud-agents --> add-assessment
  add-scaffold-command --> add-temporary-deploy
  spike-cloud-agents --> add-temporary-deploy
  add-runtime-cli --> add-doctor
  add-runtime-cli --> add-secret-capture
  spike-cloud-agents --> add-secret-capture
  add-doctor --> add-secret-capture
  add-template-app --> add-design-file
  add-runtime-cli --> add-design-file
  add-template-app --> add-auth-and-starter-schema
  spike-supabase-automation --> add-auth-and-starter-schema
  add-auth-and-starter-schema --> add-app-shell
  add-design-file --> add-app-shell
  add-template-app --> add-agent-guides-to-template
  add-agent-guides-to-template --> add-workflow-layer
  spike-agent-surfaces --> add-workflow-layer
  add-conventions-catalogue --> add-conventions-build
  add-runtime-cli --> add-conventions-build
  add-agent-guides-to-template --> add-conventions-build
  add-conventions-build --> add-method-to-template
  add-conventions-build --> add-checks
  spike-supabase-automation --> add-checks
  add-checks --> add-design-checks
  add-design-file --> add-design-checks
  spike-design-tools --> add-design-checks
  add-workflow-layer --> add-design-checks
  add-checks --> add-check-runners
  spike-vercel-release --> add-check-runners
  add-checks --> add-agent-hooks
  spike-agent-surfaces --> add-agent-hooks
  add-doctor --> add-agent-hooks
  add-checks --> add-owned-files
  add-scaffold-command --> add-owned-files
  add-doctor --> add-setup-flow
  spike-cloud-agents --> add-setup-flow
  add-setup-flow --> add-setup-github
  add-setup-flow --> add-setup-supabase
  add-auth-and-starter-schema --> add-setup-supabase
  spike-supabase-automation --> add-setup-supabase
  add-setup-github --> add-setup-vercel
  add-setup-supabase --> add-setup-vercel
  spike-vercel-release --> add-setup-vercel
  add-setup-flow --> add-service-connections
  spike-agent-surfaces --> add-service-connections
  add-setup-supabase --> add-service-connections
  add-setup-vercel --> add-ship-and-undo
  add-check-runners --> add-ship-and-undo
  add-agent-guides-to-template --> add-ship-and-undo
  add-doctor --> add-concierge
  add-concierge --> add-error-catalogue
  add-setup-flow --> add-error-catalogue
  add-workflow-layer --> add-set-up-change
  add-setup-vercel --> add-set-up-change
  add-service-connections --> add-set-up-change
  add-workflow-layer --> add-library-foundation
  add-secret-capture --> add-library-foundation
  add-concierge --> add-library-foundation
  add-app-shell --> verify-phase-1
  add-assessment --> verify-phase-1
  add-temporary-deploy --> verify-phase-1
  add-method-to-template --> verify-phase-1
  add-design-checks --> verify-phase-1
  add-agent-hooks --> verify-phase-1
  add-owned-files --> verify-phase-1
  add-ship-and-undo --> verify-phase-1
  add-error-catalogue --> verify-phase-1
  add-set-up-change --> verify-phase-1
  add-library-foundation --> verify-phase-1
  add-test-harness --> verify-phase-1
```

## Tracks

- **research**: Research: answers that shape the build. Nothing here ships.
- **template**: The app a person receives.
- **commands**: The two commands: create-plumbwell and plumbwell.
- **method**: Rules, checks and hooks.
- **setup**: Set-up and release: GitHub, Supabase, Vercel, ship it.
- **agent**: What the person's agent reads: guides, workflow, concierge, library.
- **gate**: The walk-through that ends the phase.

## After this phase

Phase 2 and the library's order are in the product specification, section 14, and are not broken down yet.
