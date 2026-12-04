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
| `add-app-shell` | The two layouts, the account page, the error, not-found, loading and empty states, the worked form and list, the style page, titles and share image | FR-UI-001, FR-UI-004, FR-UI-005, FR-UI-007 | `add-template-app`, `add-auth-and-starter-schema` |
| `add-design-file` | `DESIGN.md`, the theme tokens generated from it, light and dark, and the set-up questions that write it | FR-UI-002, FR-UI-003 | `add-template-app` |
| `add-scaffold-command` | `create-plumbwell`: checks the machine, copies the template, installs, makes the first commit | FR-SCAF-001, FR-SCAF-002 | `add-template-app` |
| `add-agent-guides-to-template` | The generated `AGENTS.md` with its routing table, the rules, and the `CLAUDE.md` beside it | FR-FLOW-001, FR-FLOW-010 | `add-template-app` |
| `add-workflow-layer` | OpenSpec initialised and pinned in the template, its `config.yaml` rules, Superpowers' skills pinned in a lock file, the teaching lines | FR-FLOW-003, FR-FLOW-004, FR-FLOW-005, FR-FLOW-011, FR-FLOW-012, FR-FLOW-013 | `add-agent-guides-to-template` |
| `add-runtime-cli` | The `plumbwell` command inside the app: the agent contract (`--json`, exit codes, the human-action payload) | Spec 5.2 | `add-scaffold-command` |
| `add-doctor` | `plumbwell doctor` and the `plumb-status` skill | FR-FLOW-002 | `add-runtime-cli` |
| `add-auth-and-starter-schema` | Sign-up, sign-in, sign-out, a protected page, the `profiles` table with RLS | FR-SCAF-006, FR-SCAF-007 | `add-template-app` |
| `add-provisioning` | `plumbwell setup`: Supabase and Vercel projects, settings written in both places, first deploy | FR-SCAF-004, FR-SCAF-005, FR-SCAF-008 | `add-runtime-cli` |
| `add-concierge` | The `plumb-concierge` skill, the voice rules, account steps | FR-CONC-001, FR-CONC-007 | `add-doctor` |
| `add-secret-capture` | `plumbwell secret set` and the chat-paste fallback | FR-CONC-002, FR-CONC-003 | `add-runtime-cli` |
| `add-error-catalogue` | Known limits and failures turned into a link and steps; paused-project recovery | FR-CONC-005, FR-CONC-006 | `add-concierge` |
| `add-conventions-catalogue` | The `conventions` directory here with its guide, the rule-file format and its validation, the base set of rules, and `plumbwell conventions build` with its stale and budget checks | FR-METH-001, FR-METH-007 | `add-runtime-cli`, `add-agent-guides-to-template` |
| `add-method-to-template` | The template's first decision records, its directory guides and their check | FR-METH-002, FR-METH-003 | `add-conventions-catalogue` |
| `add-checks` | The `plumbwell check` subcommands (secrets, boundary, access rules, imports, changes, generated files) with their fix messages | FR-METH-004, FR-METH-008 | `add-conventions-catalogue` |
| `add-design-checks` | Impeccable pinned with telemetry off, its detector and the `DESIGN.md` lint as checks, `web-design-guidelines` pinned, the `plumb-ui` skill | FR-UI-006 | `add-checks`, `add-design-file` |
| `add-hooks` | Git hooks, the continuous integration file, the Vercel build step, the hooks for each agent and the destructive-command guard | FR-METH-009, FR-METH-010 | `add-checks` |
| `add-set-up-change` | The `set-up-project` change a new app arrives with, its tasks tied to `doctor` | FR-METH-005 | `add-workflow-layer`, `add-doctor`, `add-provisioning` |
| `add-first-library-entries` | The library's shape and the foundation entries | Spec 7.5 | `add-workflow-layer` |

Phases 2 and 3 are in the product specification, section 14, and are not broken down yet.
