# Build plan (draft)

This is a hand-written outline, not yet the generated plan the fleet workflow uses. It becomes
real when the product specification settles: each line then becomes an OpenSpec change with its
requirements, and this file is generated from a data file. Until then nothing here is owned by
anyone, and no change folder exists.

## Phase 1: zero to deployed

In the order they can be built. A change lower down needs the ones above it that it names.

| Change | What it builds | Requirements | Needs |
|---|---|---|---|
| `add-template-app` | The Next.js app: layout, design system, validated settings, the page a person first sees | FR-SCAF-003 | |
| `add-scaffold-command` | `create-vibestack`: checks the machine, copies the template, installs, makes the first commit | FR-SCAF-001, FR-SCAF-002 | `add-template-app` |
| `add-agent-guides-to-template` | The generated `AGENTS.md` with its routing table, the rules, and the `CLAUDE.md` beside it | FR-FLOW-001, FR-FLOW-010 | `add-template-app` |
| `add-workflow-layer` | OpenSpec initialised and pinned in the template, its `config.yaml` rules, Superpowers' skills pinned in a lock file, the teaching lines | FR-FLOW-003, FR-FLOW-004, FR-FLOW-005, FR-FLOW-011, FR-FLOW-012, FR-FLOW-013 | `add-agent-guides-to-template` |
| `add-runtime-cli` | The `vibestack` command inside the app: the agent contract (`--json`, exit codes, the human-action payload) | Spec 5.2 | `add-scaffold-command` |
| `add-doctor` | `vibestack doctor` and the `vibe-status` skill | FR-FLOW-002 | `add-runtime-cli` |
| `add-auth-and-starter-schema` | Sign-up, sign-in, sign-out, a protected page, the `profiles` table with RLS | FR-SCAF-006, FR-SCAF-007 | `add-template-app` |
| `add-provisioning` | `vibestack setup`: Supabase and Vercel projects, settings written in both places, first deploy | FR-SCAF-004, FR-SCAF-005, FR-SCAF-008 | `add-runtime-cli` |
| `add-concierge` | The `vibe-concierge` skill, the voice rules, account steps | FR-CONC-001, FR-CONC-007 | `add-doctor` |
| `add-secret-capture` | `vibestack secret set` and the chat-paste fallback | FR-CONC-002, FR-CONC-003 | `add-runtime-cli` |
| `add-error-catalogue` | Known limits and failures turned into a link and steps; paused-project recovery | FR-CONC-005, FR-CONC-006 | `add-concierge` |
| `add-method-to-template` | The template's conventions document, its first decision records, its directory guides and their check, the browser-and-server boundary check | FR-METH-001 to FR-METH-004 | `add-agent-guides-to-template` |
| `add-set-up-change` | The `set-up-project` change a new app arrives with, its tasks tied to `doctor` | FR-METH-005 | `add-workflow-layer`, `add-doctor`, `add-provisioning` |
| `add-first-library-entries` | The library's shape and the foundation entries | Spec 7.5 | `add-workflow-layer` |

Phases 2 and 3 are in the product specification, section 14, and are not broken down yet.
