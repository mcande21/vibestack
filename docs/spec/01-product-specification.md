# Plumbwell — Product Specification

| | |
| --- | --- |
| **Version** | 0.9.0 (draft for review) |
| **Supersedes** | 0.2.0 and 0.1.0 (see git history) |
| **Last updated** | 2026-12-04 |
| **Status** | The owner has answered every open question except the licence (§13). Nothing is built yet. |

**Core stack:** Next.js (App Router) · TypeScript · Tailwind CSS · shadcn/ui · Supabase (Postgres + Auth) · Vercel

---

## 1. Summary

Plumbwell gives a non-technical builder a production-grade web app foundation from their first
prompt, and an AI agent that knows how to finish the setup with them.

It has two layers:

- **The CLI** does everything deterministic: scaffolding, provisioning cloud projects, writing
  env vars, checking health.
- **The plugin** is a set of files inside the generated repo (`AGENTS.md`, skills, MCP config)
  that makes any coding agent follow the architecture, plan before building, and act as a
  plain-English guide whenever a step needs a human.

The defining behavior is the **concierge**: when the agent reaches something only a human can do
(create an account, approve an OAuth screen, copy a key from a dashboard), it stops coding, says
exactly what to click with a deep link, waits, verifies the result itself, and carries on.

### What changed from 0.1.0

These are the substantive changes; each is explained where it appears.

1. **Supabase key names updated.** `anon` / `service_role` keys are legacy and scheduled for
   deprecation in early 2027. The spec now uses publishable and secret keys (§8.3).
2. **Secrets are not pasted into chat by default.** A hidden terminal prompt is the primary
   path; chat paste is an explicit fallback (§6.3, decision D2).
3. **A second CLI, `plumbwell`, lives inside the generated app.** Skills call its deterministic
   commands instead of having the agent improvise shell (§5).
4. **Health state is derived, not stored.** `state.json` no longer tracks whether you are logged
   in; a `doctor` command checks reality each time (§5.3).
5. **A live URL before any account exists.** Vercel now supports account-less temporary
   deployments, which lets the first "it's on the internet" moment come before sign-up (§9.2).
6. **Official Supabase and Vercel skills are installed, not rewritten.** Plumbwell's own skills
   are the thin opinionated layer on top (§7.2).
7. **Plumbwell's own skills are namespaced** (`plumb-status`, not `status`) to avoid colliding
   with agents' built-in commands (§6, decision D6).
8. Added: personas beyond the primary, user journeys, agent/OS support matrix, environments
   model, error catalog, security model, success metrics, testing strategy, risks, milestones
   with exit criteria.

### What changed in 0.3.0

1. **OpenSpec and Superpowers ship with every Plumbwell app** (owner, 4 December 2026).
   OpenSpec says what to build and records what was built; Superpowers is how the agent works
   while building it. This replaces the lightweight plan format 0.2.0 proposed (§6.2, §7.2).
2. **`AGENTS.md` routes the work, so the human does not invoke commands.** The user says what
   they want in plain words; the guide tells the agent which skill to load at each step.
   `/plumb-plan` and `/plumb-build` are gone (§6.2).
3. Requirements carry stable IDs (`FR-SCAF-001` and so on) that OpenSpec changes cite.
4. Decisions and open questions moved to `docs/build/` (§13).

### What changed in 0.4.0

Owner's decisions of 4 December 2026 (`docs/build/decisions.md`).

1. **Harness-agnostic, on published protocols.** Everything Plumbwell ships is an Agent Skill
   (`SKILL.md`), an `AGENTS.md`, or an MCP server configuration. A plugin for one agent is a
   thin wrapper around those, never the only way in (§5.1, §9.1).
2. **Superpowers is a locked dependency inside the generated app**, not a per-person install.
   Its skills are installed into `.agents/skills/` at a pinned commit, so `AGENTS.md` can name
   `using-superpowers` directly and it is there in every agent (§6.2, §7.2a).
3. **No example feature in the skeleton.** Instead there is a **library** of DevOps and
   best-practice entries a person can add when they need one (§7.5).
4. **The person sees a little of OpenSpec, as teaching.** The agent shows a short summary and
   says where the plan is kept and why, without requiring them to read it (§6.4).

### What changed in 0.5.0

Owner's decisions of 4 December 2026.

1. **A generated app's first OpenSpec change is its own set-up**: accounts, Supabase, Vercel,
   the first deploy. The person learns the method on work they need done anyway (§7.5).
2. **The method ships as files**: a conventions document, decision records and directory
   guides in every generated app, pointed to from `AGENTS.md` and held by checks (§7.6).
3. **No agent plugin in the first phase.** Agent-neutral from the start.
4. The library's first entries are the ones a sound foundation needs; all of Superpowers'
   skills are installed; a library entry is fetched with the `skills` installer.

### What changed in 0.6.0

Owner's decisions of 4 December 2026, after the research in `docs/research/`.

1. **The app's server reaches the database as the signed-in person**, so Row Level Security
   is the real lock. "The browser never talks to the database" is a rule of the app's code,
   held by a check, with two named exceptions (§7.4). This settles D3 and D20.
2. **The conventions are a catalogue**: one rule per file, assembled by a command into the
   index, the directory guides and the checks (§7.6).
3. **A failed check blocks**, with a message written for the agent. The checks run before a
   commit, before a push, in continuous integration and in the Vercel build. Hooks for each
   agent ship by default (§11.2).
4. **Nothing depends on Docker.** Database commands run against the hosted project (§7.4).
5. Every primary key is a UUID. A commit message is one plain sentence.

### What changed in 0.7.0

Owner's decisions of 4 December 2026 on the front end, after the research in
`docs/research/frontend-design-tools.md`.

1. **The skeleton's front end is spelled out**: an app shell, an account page, the two worked
   patterns every feature copies, dark mode, and a style page (§7.5).
2. **The app's look lives in `DESIGN.md`**, written at set-up from a few plain questions.
3. **Design guidance and checks are adopted, not written**: Impeccable ships in the skeleton
   with its detector as a check; Vercel's `web-design-guidelines` is the review before a
   deploy; Hallmark is a library entry for the public landing page.

### What changed in 0.8.0

The owner answered the open questions on 4 December 2026.

1. **Two databases from the first day**: development and production (§8.4). This replaces
   "one until launch".
2. **A live address before any account exists** is in the first phase (§4.1, §9.2).
3. **No telemetry for now** (§12.1). The door stays open to opt-in telemetry later.
4. Supabase is provisioned directly; secrets go through a hidden terminal prompt first; the
   vendors' pieces are always pinned in the app and their bundles are offered as well; skills
   are prefixed `plumb-`; the in-app command is a scoped package; generated apps use npm.

### What changed in 0.9.0

**The product is named Plumbwell** (owner, 4 December 2026). It was VibeStack until then. A
plumb line shows that a wall is true; the name says the app is built straight. The command a
person runs is `create-plumbwell`, the command inside an app is `plumbwell`, the app's folder
for project identity is `.plumbwell`, and Plumbwell's own skills are prefixed `plumb-`. The
name is locked for now; domains, the npm name and a trademark check are still to do.

---

## 2. Users and problems

### 2.1 Personas

| Persona | Who they are | What they need from Plumbwell |
| --- | --- | --- |
| **Vibe coder** (primary) | Has product ideas and can prompt an agent. Has never configured a `.env` file. May not know what a terminal "working directory" is. | Never see a stack trace as the *answer*. Always know the one next thing to do. |
| **Technical builder** (secondary) | A developer who wants a fast, sane start and good agent guardrails. | Skip the hand-holding (`--yes`, flags), eject or override any convention. |
| **The coding agent** (first-class user) | Claude Code, Codex, Cursor, and others, local or cloud. Runs most CLI commands on the human's behalf. | Machine-readable output, non-interactive flags, idempotent commands, explicit "a human is needed now" signals. |

Treating the agent as a user is a design constraint, not a slogan: in practice the human pastes
one line into an agent and the agent drives the CLI. Every command must work without a TTY.

### 2.2 Problems

1. **Setup friction.** Accounts, keys, and wiring Supabase to Vercel come before any app logic.
2. **Architectural drift.** Unguided agents invent folder structures, skip Row Level Security,
   and hand-roll UI that ignores the design system.
3. **The human wall.** At an auth wall or missing key, agents dump a trace or loop, instead of
   asking for the three clicks that would unblock them.
4. **Silent insecurity.** Apps ship with tables readable by anyone, or a secret key in client
   code. The builder cannot tell.
5. **The second-week cliff.** Free projects pause, tokens expire, limits get hit. Nothing in a
   boilerplate helps on day 10.

### 2.3 Positioning

| Alternative | What it does well | Where Plumbwell differs |
| --- | --- | --- |
| Hosted builders (Lovable, Bolt, v0, Replit, Base44) | Zero setup, instant preview | You own the repo and the cloud accounts; no platform lock-in; works in the agent you already use |
| Agent starter kits (e.g. AI Coding Starter Kit, Vibe Coding Toolkit) | Good rules, skills, and workflows in-repo | Those leave cloud setup manual (clone, copy `.env.local.example`, paste keys). Plumbwell automates provisioning and guides the human parts |
| Spec workflows (OpenSpec) and working methods (Superpowers) on their own | A rigorous propose → apply → archive loop; disciplined brainstorming, planning, debugging and verification | Plumbwell installs both, wires them together, adds the stack's rules (a plan must state the schema and who can read and write each table), and removes the need to know their commands |
| Plain `create-next-app` + official skills/MCP | Canonical, maintained by the vendors | Plumbwell composes these and adds onboarding, guardrails, and health checks |

---

## 3. Goals, non-goals, principles

### 3.1 Goals (v1)

- From one pasted line to a deployed, authenticated, database-backed app in under 15 minutes,
  for someone with no accounts.
- Zero manual edits to env files.
- Every generated table has RLS enabled with policies, enforced by checks rather than by hope.
- Works in Claude Code, Codex CLI, and Cursor on macOS, Windows, and Linux.

### 3.2 Non-goals (v1)

- **No automated account creation.** No CAPTCHA bypassing, no ToS workarounds.
- **No hosting of our own.** Plumbwell has no backend, no accounts, no dashboard.
- **No stack choice.** One stack. No "pick your ORM" prompts.
- **No mobile apps, no monorepos, no multi-tenant SaaS billing kit.**
- **No local Supabase (Docker) requirement.** Too heavy for the primary persona.

### 3.3 Product principles

1. **One next step.** At any moment the user is told exactly one thing to do next.
2. **Deterministic where possible, conversational where necessary.** If a step can be a CLI
   command with an exit code, it is not left to prompt-following.
3. **Verify, don't trust.** After a human step, the agent checks it worked (`whoami`, a test
   query) rather than asking "did that work?".
4. **Idempotent and resumable.** Any command can be re-run after a failure, a closed laptop, or
   a new agent session, and picks up where it left off.
5. **Safe by default, explicit to override.** Destructive and money-spending actions need a
   human yes each time.
6. **Compose, don't fork.** Use vendor CLIs, MCP servers, and skills as they ship.

---

## 4. User journeys

### 4.1 Zero to deployed (primary)

Starting point: the user has a coding agent installed and an idea. They paste the line from the
Plumbwell homepage into the agent.

| # | What happens | Who acts |
| --- | --- | --- |
| 1 | Agent runs `npx create-plumbwell my-app --agent` | Agent |
| 2 | CLI checks prerequisites (Node, git), scaffolds the app, installs dependencies, makes the first commit | CLI |
| 3 | App runs locally; agent shows the URL | Agent |
| 4 | CLI makes a temporary Vercel deployment and returns a live URL. No account yet | CLI |
| 5 | Concierge: "You need two free accounts. Open this link, click *Continue with GitHub*, tell me when done." | Human |
| 6 | CLI runs the login flows; browser opens; human approves | Human + CLI |
| 7 | CLI creates the Supabase project, waits for the database, creates/links the Vercel project, writes env vars in both places, applies the starter migration | CLI |
| 8 | CLI registers MCP servers; human approves each OAuth prompt on first use | CLI + Human |
| 9 | `plumbwell doctor` is all green; agent says what was set up, in plain English, and asks what to build | Agent |

Steps 5–8 are the only ones that need the human, and total about six clicks.

### 4.2 Add a feature

1. User: "Let people save recipes and share them with a link."
2. The agent asks the few questions it needs, then writes an OpenSpec change: what the feature
   does, the tables, **who can read and write each table**, the screens. No code yet. The user
   typed no command; `AGENTS.md` told the agent this is how a feature starts.
3. The agent summarises the change in a few plain sentences. The user says yes, or says what to
   change.
4. The agent builds the tasks in order: migration (with RLS), server actions, UI from the
   design system.
5. Checks run (types, lint, RLS audit, build). Failures feed the debug loop, not the user.
6. Preview deploy, then a three-step manual test list for the human. When they are happy the
   change is archived, and its requirements join the record of what the app does.

### 4.3 Connect a service

"Add Stripe payments" → agent scaffolds the integration → stops → gives the dashboard deep link
and says which key to copy → user stores it through the secure prompt (§6.3) → CLI writes it
locally and to Vercel → agent verifies with a harmless API call → continues.

### 4.4 Come back later

New session, ten days on. Auto-boot runs `plumbwell doctor`. It finds the Supabase project
paused for inactivity. The agent opens with: "Your database went to sleep because the app wasn't
used for a week. Open this link and click *Restore*; it takes about a minute. I'll check when
you're back." No failed command comes first.

### 4.5 Someone else clones the repo

`plumbwell doctor` sees a linked project but no local env file and no logins, and routes to the
same concierge steps, minus provisioning.

---

## 5. Architecture

### 5.1 Components

| Component | Ships as | Runs when | Responsibility |
| --- | --- | --- | --- |
| **`create-plumbwell`** | npm package, run via `npx` | Once, at project creation | Prerequisite checks, scaffold from template, install, first commit, then hand off to `plumbwell setup` |
| **`plumbwell`** (runtime CLI) | devDependency of the generated app | Throughout the project's life | `doctor`, `setup`, `secret set`, `env sync`, `mcp install`, `update`. The deterministic layer skills call |
| **The agent files** | Files in the generated repo | Loaded by the agent each session | `AGENTS.md`, skills, MCP config. Published formats only, so any agent can read them |
| **The template** | Directory in this repo, copied by the scaffolder | — | The Next.js app and its conventions |
| **The skills** | Agent Skills, written once in this repo | Copied into the template; installable on their own | Plumbwell's own skills: concierge, status, the stack's rules |
| **The library** | Agent Skills, one per practice | Added to an app on request, through an OpenSpec change | DevOps and best practices: continuous integration, backups, a staging environment, error tracking and so on (§7.5) |
| **Agent plugins** | One thin wrapper per agent that has a plugin system | Before a project exists | A start command and the concierge, so "install Plumbwell" works where people expect it. Each declares Superpowers as a dependency where the agent's plugin format allows |

**Published protocols only.** The three formats every part is written in are Agent Skills
(<https://agentskills.io>), `AGENTS.md`, and the Model Context Protocol. A plugin is a
convenience for one agent and holds nothing the repository does not also hold; a hook is an
optimisation, never the only thing that makes a step happen.

The 0.1.0 draft had one CLI that ran once. The runtime CLI is new, and is the main structural
change. The reasoning: a skill that says "append the key to `.env.local`, check `.gitignore`,
then run `vercel env add` for three environments" will be executed slightly differently by
every model on every run. A skill that says "run `plumbwell secret set STRIPE_SECRET_KEY`" will
not. Skills hold judgment and conversation; the CLI holds procedure.

> Checked on npm on 4 December 2026: `plumbwell` and `create-plumbwell` are both free, so the
> runtime CLI is the package `plumbwell` and installs a command of the same name.

### 5.2 The agent contract

Every `plumbwell` command supports:

- `--json`: a single JSON document on stdout; human-readable progress on stderr.
- **No prompts without a TTY.** If input is needed and none can be given, exit with a structured
  result rather than hanging.
- **Exit codes:** `0` done · `1` failed · `10` human action required.
- **Human-action payload** on exit 10:

```json
{
  "status": "human_action_required",
  "step": "supabase_login",
  "say": "You need a free Supabase account. Open the link and choose Continue with GitHub.",
  "url": "https://supabase.com/dashboard/sign-up",
  "then": "plumbwell setup --resume",
  "verify": "plumbwell doctor --only supabase_auth"
}
```

The concierge skill is then mostly a renderer for this payload, which keeps wording consistent
across agents and lets us fix a broken link in one place.

### 5.3 State

The 0.1.0 draft tracked onboarding in `.agents/state.json`. Stored state like "Supabase Auth:
done" goes stale: tokens expire, projects pause, a teammate clones the repo. So:

| File | Committed | Contains |
| --- | --- | --- |
| `.plumbwell/project.json` | Yes | Non-secret identity: template version, Supabase project ref, Vercel project and team IDs, chosen region |
| `.plumbwell/local.json` | No (gitignored) | Per-machine cache: last doctor result, resume point of an interrupted setup, user's stated preferences (e.g. "skipped GitHub") |
| Auth status, env completeness, project health | — | **Never stored.** `plumbwell doctor` computes them live |

### 5.4 `plumbwell doctor`

Checks, in dependency order. Each has an id, a plain-English label, a status
(`ok` / `todo_auto` / `todo_human` / `warn`), and a next step.

| Group | Checks |
| --- | --- |
| Machine | Node version · git installed · package manager · inside a Plumbwell project |
| Accounts | Supabase CLI authenticated · Vercel CLI authenticated |
| Cloud | Supabase project exists and is active (not paused) · Vercel project linked |
| Wiring | Required env vars present locally · same vars present on Vercel · values match the linked project |
| Database | Starter migration applied · no migration drift · every table in `public` has RLS enabled |
| Agent | Skills present and unmodified vs. template version · MCP servers registered for the detected agent |
| Safety | `.env*` gitignored · no secret-looking strings in tracked files · no secret key under a `NEXT_PUBLIC_` name |

`doctor` output is what the session-start auto-boot shows the agent.

### 5.5 Auto-boot

| Agent | Mechanism |
| --- | --- |
| Claude Code | A session-start hook in `.claude/settings.json` runs `plumbwell doctor --json --quick` and injects the result |
| Others | `AGENTS.md` opens with: "Before your first action in a session, run `plumbwell doctor --json`." |

`--quick` skips network calls so the hook adds well under a second; the full check runs on
demand or when the quick check finds something.

---

## 6. Functional requirements

Priorities: **P0** = required for the phase listed · **P1** = should have · **P2** = later.

### 6.1 Scaffolding and provisioning

| ID | Requirement | Pri | Phase |
| --- | --- | --- | --- |
| FR-SCAF-001 | `npx create-plumbwell <name>` produces a running app with one command; interactive for humans, flag-driven for agents | P0 | 1 |
| FR-SCAF-002 | Prerequisite check with plain-English fixes and install links (Node version, git, git identity) | P0 | 1 |
| FR-SCAF-003 | Scaffolded app builds, type-checks, and lints clean with zero edits | P0 | 1 |
| FR-SCAF-004 | `plumbwell setup` provisions Supabase and Vercel end-to-end, and resumes after interruption | P0 | 1 |
| FR-SCAF-005 | Env vars written to `.env.local` and to Vercel (production, preview, development) with no human editing | P0 | 1 |
| FR-SCAF-006 | Starter schema applied: `profiles` table tied to auth users, RLS on | P0 | 1 |
| FR-SCAF-007 | Working auth out of the box: sign up, sign in, sign out, protected route | P0 | 1 |
| FR-SCAF-008 | First production deploy and returned URL | P0 | 1 |
| FR-SCAF-009 | Optional GitHub repo creation and Vercel Git connection, so pushes create previews | P1 | 1 |
| FR-SCAF-010 | Account-less temporary deploy before sign-up (D5) | P1 | 1 |
| FR-SCAF-011 | MCP servers for Supabase and Vercel registered for the detected agent(s), scoped to this project | P0 | 2 |
| FR-SCAF-012 | `plumbwell update` pulls newer plugin files (skills, `AGENTS.md` sections) without touching app code | P1 | 2 |

### 6.2 Agent workflow

| ID | Requirement | Pri | Phase |
| --- | --- | --- | --- |
| FR-FLOW-001 | `AGENTS.md` constitution: architecture rules, safety rules, where things go, when to stop and ask | P0 | 1 |
| FR-FLOW-002 | `plumb-status`: renders `doctor` as a checklist with the single next step | P0 | 1 |
| FR-FLOW-003 | A request for new behaviour becomes an OpenSpec change (behaviour, data model, access rules per table, screens) before any code, and the agent stops for a plain-English yes | P0 | 1 |
| FR-FLOW-004 | The agent builds only from an approved change, task by task, and archives it when the user accepts the result | P0 | 1 |
| FR-FLOW-005 | OpenSpec is installed and initialised in the generated app, pinned, with its skills in `.agents/skills/` and a `config.yaml` carrying the stack's rules | P0 | 1 |
| FR-FLOW-010 | `AGENTS.md` routes every kind of request to the right OpenSpec and Superpowers skills, so the user never needs to type a command to get the right process | P0 | 1 |
| FR-FLOW-011 | Superpowers' skills are installed into the generated app at a pinned commit, recorded in a lock file, and `AGENTS.md` names `using-superpowers` as the first skill of every session | P0 | 1 |
| FR-FLOW-013 | The first time each step happens, the agent says in one or two sentences what the step is and why it exists (a proposal, a task list, an archive), and where the file is. It does not repeat the lesson | P1 | 1 |
| FR-FLOW-012 | A small fix takes a short path: no proposal ceremony, but still recorded | P1 | 1 |
| FR-FLOW-006 | Debug loop: on a failed build, deploy, or query, the agent fetches logs itself (CLI or MCP) and proposes a fix; it asks the human only after two failed attempts, with a summary rather than a trace | P0 | 2 |
| FR-FLOW-007 | RLS audit runs before a change is called done and in CI; a table without RLS fails the check | P0 | 2 |
| FR-FLOW-008 | After a preview deploy, a three-step manual test list specific to the change, for phone and desktop | P1 | 2 |
| FR-FLOW-009 | `plumb-launch`: pre-production checklist (separate production database, auth email settings, custom domain, plan limits) | P1 | 3 |

**How the two tools fit together.** OpenSpec owns the documents: the proposal, the
requirements with their scenarios, the design, the task list, and the archive. Superpowers owns
the conduct: brainstorming before deciding, planning before building, systematic debugging,
verifying before claiming something is done. Where they overlap, the generated `AGENTS.md`
settles it: the plan lives in the change folder, not in a separate plans folder, and testing
follows the app's own testing rule rather than a failing test before every line.

**How the routing works (FR-FLOW-010).** The generated `AGENTS.md` has a short table: for each
kind of request, the skills to load, in order. Superpowers' `using-superpowers` skill already
makes an agent check for a relevant skill before it acts; the table tells it which ones apply
in this project and where OpenSpec comes in.

| The user says something like | The agent does |
| --- | --- |
| "I want to add…", "Can it also…" | Brainstorm with the user, then propose an OpenSpec change; wait for yes; build; verify; archive |
| "It's broken", "I get an error" | Systematic debugging; a fix takes the short path |
| "Change the colour", "Fix this typo" | The short path |
| "Is it set up?", "What's next?" | `plumb-status` |
| "Add payments", "Send emails" | `plumb-connect`, inside an OpenSpec change |
| Anything that needs an account, a key or a click | `plumb-concierge` |

**What Plumbwell adds to OpenSpec.** A `config.yaml` whose rules make every proposal state, in
plain words first, who can see and change each piece of data, and make every task list end with
the checks. A proposal without the access section does not validate. Approval is asked for in a
short plain summary; the user is never required to read the change folder.

**Superpowers as a dependency (FR-FLOW-011).** Its skills are plain Agent Skills under an MIT
licence. The scaffolder installs the ones Plumbwell uses into `.agents/skills/` with the
cross-agent `skills` installer, which writes `skills-lock.json` with the commit and a content
hash for each. That is the dependency declaration: it is in the repository, the same for every
agent and every teammate, and updated on purpose. Superpowers' own plugin starts each session
by loading `using-superpowers` through a hook; here the first line of `AGENTS.md` does that
job, because not every agent has hooks.

Where an agent has a plugin system with dependencies (Claude Code's `plugin.json` has a
`dependencies` field), Plumbwell's plugin for that agent also declares Superpowers there.
Whether a session that has both the plugin and the in-repo copies sees each skill twice is a
spike (§12.4).

### 6.3 Concierge

| ID | Requirement | Pri | Phase |
| --- | --- | --- | --- |
| FR-CONC-001 | **Account concierge.** Detects missing Supabase/Vercel auth, gives the sign-up deep link, recommends GitHub sign-in, runs the login flow when the user says ready, verifies with `whoami` | P0 | 1 |
| FR-CONC-002 | **Secret capture.** `plumbwell secret set <NAME>` prompts with hidden input, validates the format, writes `.env.local`, syncs to Vercel, prints only a masked confirmation | P0 | 1 |
| FR-CONC-003 | **Chat-paste fallback.** If the user pastes a key into chat anyway, or cannot use a terminal, the agent stores it via `plumbwell secret set <NAME> --stdin`, never repeats it, and tells the user once that the key is now in their chat history and how to rotate it | P0 | 1 |
| FR-CONC-004 | **Service connect** (`plumb-connect`): scaffold integration → deep link to the exact key page → capture → verify with a harmless call | P0 | 3 |
| FR-CONC-005 | **Limit guardrails.** Recognize known limit and billing errors and translate them into a link plus steps (catalog in §10) | P0 | 1 |
| FR-CONC-006 | **Paused-project recovery.** Detect a paused Supabase project at session start and guide the restore | P0 | 1 |
| FR-CONC-007 | Every concierge message follows the voice rules in §6.4 | P0 | 1 |

**Why paste-in-chat is not the default (FR-CONC-002 vs. the 0.1.0 draft).** A key typed into chat is
sent to the model provider, stored in the conversation transcript, and may be logged by the
agent harness. "Don't echo it back" does not undo that. A hidden terminal prompt keeps the
secret off that path entirely, and costs the user one extra step: the agent says "run this,
then paste your key where it asks." Chat paste remains because some users will do it regardless
and some agent surfaces have no terminal the user can type into. This is decision D2.

Key format validation (FR-CONC-002) catches the commonest mistake cheaply: pasting the wrong key.
`sk_live_…` when a test key was asked for, a publishable key where a secret belongs, or a legacy
`eyJ…` Supabase JWT, each get a specific message.

### 6.4 Concierge voice

- One action per message. Never a numbered list of five things across three websites.
- Say what the user will see: "a green **Continue with GitHub** button", not "authenticate".
- Always include the exact URL.
- Say how long it takes and what happens next.
- No jargon without a five-word gloss the first time ("an API key — a password for apps").
- Never show a stack trace as the message. Offer it: "Want the technical details?"
- End with what to reply: *"Say **done** when you see the dashboard."*
- Teach a little, once. The first time a step of the process appears, say what it is and why:
  "I've written the plan down in `openspec/changes/add-recipes/` so that I, or any other agent,
  can pick this up later. Here it is in three sentences." Never require the person to read the
  file, and never give the same lesson twice.

---

## 7. The generated app

### 7.1 Layout

```text
my-app/
├── AGENTS.md                      # Constitution: read by Codex, Cursor, and others
├── CLAUDE.md                      # One line: @AGENTS.md
├── .agents/skills/                # Plumbwell skills (cross-agent location)
│   ├── openspec*/                 # OpenSpec's skills, written by `openspec init`
│   ├── using-superpowers/ …       # Superpowers' skills, pinned in skills-lock.json
│   ├── plumb-concierge/SKILL.md    # Accounts, secrets, limits, recovery
│   ├── plumb-status/SKILL.md       # Render `doctor` as a checklist with one next step
│   ├── plumb-data/SKILL.md         # House rules for migrations, queries, RLS
│   ├── impeccable/ …              # Design commands and the detector, pinned in skills-lock.json
│   ├── plumb-ui/SKILL.md           # Tokens, primitives, where a component goes, which tool when
│   ├── plumb-ship/SKILL.md         # Deploy, preview, review checklist, debug loop
│   └── plumb-connect/              # Phase 3: one reference file per service
├── .claude/
│   ├── skills/                    # Mirror of .agents/skills (generated; see below)
│   └── settings.json              # Session-start hook, permissions
├── .mcp.json                      # Claude Code MCP servers (project scope)
├── .cursor/mcp.json               # Cursor MCP servers
├── skills-lock.json               # Commit and hash of every installed outside skill
├── .plumbwell/project.json        # Non-secret project identity
├── DESIGN.md                      # The app's look: tokens and the reasons for them
├── openspec/
│   ├── config.yaml                # The stack's rules for every proposal and task list
│   ├── changes/                   # Planned work, one folder per change
│   └── specs/                     # What the app does today, updated on archive
├── supabase/
│   ├── config.toml
│   └── migrations/                # SQL migrations, the only way schema changes
├── src/
│   ├── app/                       # Routes, layouts; (auth) and (app) groups
│   ├── components/ui/             # shadcn/ui primitives (do not hand-edit)
│   ├── components/                # App components composed from ui/
│   ├── lib/supabase/              # browser, server, and admin clients
│   ├── lib/env.ts                 # Validated env access; server-only secrets
│   ├── server/actions/            # All writes: validated Server Actions
│   ├── server/queries/            # All reads: typed query functions
│   └── types/database.ts          # Generated from the live schema
├── .env.example                   # Names only, committed
└── .env.local                     # Values, gitignored, written by the CLI
```

**Skill locations.** `.agents/skills/` is the cross-client convention in the Agent Skills
guidance; clients also commonly scan their own directory, and many scan `.claude/skills/`.
Symlinks would avoid duplication but break on Windows without developer mode, so
`.claude/skills/` is a generated copy, kept in step by `plumbwell update` and verified by
`doctor`. Which clients need the mirror at all is a spike (§12).

**Skill rules** (from the Agent Skills specification): `name` must match its directory, be
lowercase with hyphens, at most 64 characters; `description` at most 1024 characters and must
say when to use the skill; keep `SKILL.md` under 500 lines and push detail into `references/`.

### 7.2 Vendor skills

Supabase and Vercel both publish maintained skills (`npx skills add supabase/agent-skills`,
Vercel's `vercel-react-best-practices`, `deploy-to-vercel`, and others). Plumbwell installs a
pinned set of these at scaffold time rather than writing its own Postgres or React guidance.
Plumbwell's own skills cover only what the vendors cannot: this project's conventions, the
plan/build loop, and the concierge. `plumb-data` says "migrations only, RLS always, reads in
`server/queries`"; it defers to the Supabase skill for *how* to write a good policy.

**Design** follows the same rule: adopt, do not write. Three outside pieces, each pinned:

| Piece | What it gives | Where it runs |
| --- | --- | --- |
| Impeccable (Apache-2.0) | Design commands for the agent (critique, audit, polish, harden and more) and a detector of fixed rules that needs no model, no key and no account | The skill, in the app. The detector, as a check (§7.5) |
| Vercel's `web-design-guidelines` | A review of accessibility and behaviour, by file and line | Before a deploy |
| The DESIGN.md format (Google, Apache-2.0) | One file for the app's look, with a command that lints it | Set-up, and a check |

Impeccable's telemetry is turned off in a generated app. Its detector's engine is a compiled
program, so its version is pinned exactly and moved only on purpose. `plumb-ui` holds only what
these cannot know: use the tokens, use the primitives, where a component goes, and which of
the above to use when.

Both vendors also ship bundled agent plugins (skills + MCP in one install). The pinned pieces
are always installed in the app, so every agent works. Where a person's agent supports a
vendor's bundle, the concierge offers to install it as well (decided 4 December 2026).

### 7.2a The workflow layer

| Tool | Where it lives | How it gets there | Pinned by |
| --- | --- | --- | --- |
| OpenSpec | `openspec/`, its skills in `.agents/skills/`, the CLI as a devDependency | `openspec init` during scaffolding | `package.json` |
| Superpowers | Its skills in `.agents/skills/` | The `skills` installer during scaffolding | `skills-lock.json` |
| Supabase and Vercel skills | `.agents/skills/` | The same installer | `skills-lock.json` |

`doctor` compares the installed skills with the lock file and reports any that were edited or
are missing. `plumbwell update` moves the pins forward on purpose.

### 7.3 Architecture rules (enforced)

Rules are only as good as their enforcement. Each has a mechanism beyond prose.

| Rule | Enforcement |
| --- | --- |
| Schema changes only through files in `supabase/migrations/` | `AGENTS.md` + `doctor` drift check |
| No code changes without an open OpenSpec change | A check that blocks the commit; a flag bypasses it for a small fix |
| Every table has RLS enabled and at least one policy | A check that reads the migration files, and Supabase's database advisors run against the hosted project |
| The secret key is used only in `lib/supabase/admin.ts`, which is server-only | `server-only` import + lint rule restricting the import path |
| No secret under a `NEXT_PUBLIC_` name | `lib/env.ts` schema + `doctor` |
| The app's code never queries the database from the browser: reads go through `server/queries`, writes through `server/actions`, inputs validated with a schema (§7.4, FR-METH-004) | A boundary check: browser code may import only the sign-in client |
| UI uses `components/ui` primitives and theme tokens; no raw hex colors | Lint rule + `plumb-ui` skill |
| No new dependency without saying why | `AGENTS.md` |

### 7.4 Data access

Decided by the owner on 4 December 2026 (questions D3 and D20). Server Actions and plain query
functions, `supabase-js` with generated types, no ORM, no tRPC.

- **The server reaches the database as the signed-in person**: the publishable key and the
  person's session cookie. Row Level Security is therefore the real lock and holds even when
  the agent forgets a check in the app's code. The app's own checks are the second lock.
- **"The browser never talks to the database" is a rule of the app's code**, held by the
  boundary check. It is not something the database refuses: a signed-in person's browser could
  call the database directly and would get exactly what the policies allow. So a table is
  granted to the signed-in role one by one in its migration, and nothing is granted to the
  signed-out role unless the table is public on purpose.
- **Two exceptions** to "everything through the app's server", both recommended by the Next.js
  documentation: a webhook or a callback arrives at a Route Handler, and a large file goes
  from the browser straight to storage with an address the server issues.
- **The secret key** bypasses Row Level Security. It is used in one server-only module that
  never carries a person's cookies, for tables no person reads directly.
- **Every primary key is a UUID.** Ids appear in addresses, and a number invites guessing the
  next one.
- **No `DATABASE_URL` and no Docker.** Migrations, the database advisors, generated types and
  policy tests run through the Supabase command against the hosted project (its `--remote`
  flag). An ORM connecting with the database password would bypass Row Level Security.

### 7.5 The skeleton and the library

**The skeleton** is what a person has on the first day. It proves the whole chain works
(browser, sign-in, a database with access rules, a deploy) with as little code as possible for
an agent to trip over later. It holds no example feature.

| Layer | In the skeleton |
| --- | --- |
| App | A landing page, sign-up, sign-in, sign-out, a signed-in home and an account page, inside an app shell (below) |
| Design | `DESIGN.md`, theme tokens generated from it, light and dark, about fifteen shadcn/ui primitives, a style page |
| Data | A `profiles` table with RLS, one query, one server action, generated types |
| Agent | `AGENTS.md` with the routing table; OpenSpec; Superpowers' skills; Plumbwell's skills |
| Tooling | The `plumbwell` command, lint, type-check, the RLS check, MCP configuration |
| Method | `docs/conventions.md`, the first decision records, and a guide in each working directory (§7.6) |
| Record | One open change, `set-up-project`, already written and waiting (below) |

**The front end of the skeleton.** Still no example feature: these are the parts every app
ends up needing, and the two shapes every feature copies.

| Part | What ships |
| --- | --- |
| The look | `DESIGN.md` at the root, in Google's DESIGN.md format: colours, type, radius and spacing as tokens, and a few sentences on why. The stylesheet's theme tokens are generated from it, so there is one source. Light and dark from the first day |
| Primitives | About fifteen shadcn/ui parts nearly every app needs: button, input, label, form field, card, dialog, dropdown menu, toast, skeleton, avatar, badge, alert, tabs, table, separator. More are added with the shadcn command when a change needs one |
| Type and icons | One font pair loaded with `next/font`; one icon set |
| App shell | A signed-out layout (landing, sign-in, sign-up) and a signed-in layout with navigation, a user menu, a light and dark switch, and sign-out |
| Pages every app needs | Error, not found, loading, and an empty state |
| Account page | Change name, change password, delete account (asks for a yes). It is the worked example of a form |
| Two worked patterns | A form: schema validation, the error beside its field, a pending state, a toast on success. A list: its loading, empty and error states |
| Style page | Every token and primitive on one screen, in development only. The person sees their look; the agent has a reference |
| A public site's basics | Page titles and descriptions, a favicon, a share image, a layout that works on a phone first |

**The look is chosen at set-up.** The concierge asks three or four plain questions (the app's
name, who it is for, the tone, a colour) and writes `DESIGN.md` from the answers. A person who
skips them gets a neutral look and can answer later; nothing else waits on it.

**Design checks.** Three, all `plumbwell check` subcommands (FR-METH-008):

| Check | When | Needs |
| --- | --- | --- |
| `DESIGN.md` is well formed, its references resolve and its colours meet contrast | Before a commit, when it changes | Nothing |
| Impeccable's detector on the source files | Before a commit | Nothing; about a second |
| Impeccable's detector on the rendered pages, which finds about three times as much (contrast, tiny text, nested cards) | Before a push and before a deploy, where a browser exists | A browser and the app running. Skipped, and said so, where there is none |

Tried on 4 December 2026 on a Next.js, shadcn/ui and Tailwind app: no false alarm on a plain
page, and 12 kinds of fault found on a faulty one. Which rules block and which only advise is
set rule by rule.

| ID | Requirement | Pri | Phase |
| --- | --- | --- | --- |
| FR-UI-001 | A generated app has a signed-out and a signed-in layout, an account page, and error, not-found, loading and empty states | P0 | 1 |
| FR-UI-002 | A generated app has `DESIGN.md`; its theme tokens are generated from it; light and dark both work | P0 | 1 |
| FR-UI-003 | Set-up asks for the app's look in plain questions and writes `DESIGN.md`; skipping them gives a neutral look | P1 | 1 |
| FR-UI-004 | A generated app has one worked form and one worked list that follow the conventions | P0 | 1 |
| FR-UI-005 | A style page shows every token and primitive, in development only | P1 | 1 |
| FR-UI-006 | The design checks above run with the other checks and report in the same form | P0 | 1 |
| FR-UI-007 | Every page has a title and a description; the app has a favicon and a share image | P1 | 1 |

**Set-up is the first change.** A new app arrives with one OpenSpec change already proposed:
getting the whole system running. Its tasks are the set-up steps, in order:

1. Create a Supabase account and sign in.
2. Create the database project and wait for it to be ready.
3. Write the app's settings on this machine.
4. Apply the first migration and check the access rules.
5. Create a Vercel account and sign in.
6. Create and link the Vercel project; copy the settings there.
7. Deploy, and point sign-in at the deployed address.
8. Connect the agent to Supabase and Vercel (MCP).
9. Sign up in the live app as the first user.

Each task is one `plumbwell` command or one concierge step, and is ticked from what `doctor`
finds, not from memory. The proposal says in plain words what each service is for and what it
costs. When the last task is done the agent archives the change, and `openspec/specs/` then
holds the app's first capabilities: how it is hosted and configured, and how accounts work.
The person has now seen a whole change, from proposal to archive, on work with an obvious
point. Their first feature is the second change.

**The library** is where everything else lives: DevOps and best practices, not components. An
entry is one practice a growing app eventually needs. The first entries are the ones
a sound foundation needs: continuous integration (the app's own checks on every push) · a
secret scan · dependency updates and an audit · database backups and a restore drill · error
tracking · a staging environment. Later: a designed public landing page (Hallmark) · uptime and cost alerts · a custom domain · rate
limiting · tests for the parts that matter.

An entry is an Agent Skill, so any agent can use it and it can be installed on its own:

- its description says when a person needs it, in their words ("my app went down and I didn't know");
- its body tells the agent how to apply it to a Plumbwell app, as an OpenSpec change;
- its `references/` explain the practice in plain language, for the teaching moment;
- its `assets/` hold any files it adds.

Entries are not installed into a new app. `AGENTS.md` tells the agent the library exists and
how to look in it; `doctor` may suggest one when it sees the need (a deployed app with no
backups). An entry is fetched from the Plumbwell repository with the `skills` installer and
recorded in `skills-lock.json` like any other outside skill.

### 7.6 The method a generated app carries

A person building with an agent has no senior engineer to keep the work in order. Plumbwell
puts that discipline in files the agent reads at the start of every session, and in checks
that hold it to them. Skills are loaded only when they match a task; a convention has to hold
all the time, so it lives in documents `AGENTS.md` points to.

| File in the app | What it holds | How the agent is held to it |
| --- | --- | --- |
| `AGENTS.md` | What applies everywhere, the routing table, the rules that do not bend, and where to look | Read at the start of every session |
| `docs/conventions.md` | How things are named, shaped and changed | Named in every guide; lint rules and checks where a rule can be checked |
| `docs/decisions/` | One record per costly choice, with its reasons | The agent reads the list before planning, and adds a record when a change makes such a choice |
| A guide in each working directory | What the directory is for, its layout, its rules, how to test there | `plumbwell guides check`, the same check this repository uses |

**What the conventions cover.** The template's document is written with the template; these
are its sections.

| Area | The rule, in short |
| --- | --- |
| Names | One rule each for files, components, functions, tables and columns, settings, routes, changes |
| Where code goes | By feature, not by kind; a fixed place for reads, writes, shared UI and helpers |
| Backend for the frontend | The app's code never queries the database from the browser. Screens ask the app's own server, which checks who is asking and validates the request. Row Level Security is the lock underneath (§7.4) |
| The server boundary | Every write is validated; every answer and every error has one shape; secrets are read in one server-only place |
| Database changes | Only through migration files; add first, remove later; a new table arrives with its access rules; destructive SQL needs a yes |
| Environments | Which address and which database each of local, preview and production uses, and what may run where |
| Outside services | Each behind one small interface; a missing key means "not configured", never invented data |
| Errors and logs | One way to report an error; nothing personal and no secret in a log |
| Dependencies | Exact versions; a library is added by the change that needs it, with a reason |
| Git | One change, one branch, one pull request; a commit message is one plain sentence |
| Testing | What is tested now and what is deferred, stated plainly |

**The conventions are a catalogue.** Each rule is one file with a stable id, a one-line
summary, a tier, the directory it applies to, its source, its check and the fix its check
prints. `plumbwell conventions build` assembles an app's rule set from them, the same way
every time:

| Tier | Where the summary goes | When the agent reads it |
| --- | --- | --- |
| Always | The index in `docs/conventions.md` | Every session |
| Directory | The "Conventions" section of that directory's guide | When it works there |
| On demand | Nowhere; the body is found through a skill | When the task calls for it |

The full bodies sit in a skill's reference folder. The always tier holds at most 25 rules and
the root guide stays under 200 lines; a check fails past either. The files the command writes
are generated and never edited by hand. The proposed base set, 23 always-read rules and 24 in
directory guides, is in `docs/research/conventions-catalogue.md`.

**The first decision records** arrive written: why this stack; why the browser reaches data
only through the server; why changes go through OpenSpec; why two databases from the first day. Each
gives the reason in a few plain paragraphs, so the person can read why their app is built the
way it is.

**Growing with the app.** When a change adds a working directory, it adds that directory's
guide. When a change makes a costly choice, it adds a record. When a library entry brings a
new practice, it brings its own rule files and the build runs again. The method is not a fixed document the
app outgrows.

| ID | Requirement | Pri | Phase |
| --- | --- | --- | --- |
| FR-METH-001 | A generated app has `docs/conventions.md` covering the areas above, and every guide in the app sends the agent to it | P0 | 1 |
| FR-METH-002 | A generated app has `docs/decisions/` with its first records and a format; the agent adds a record when a change makes a choice that is costly to reverse | P0 | 1 |
| FR-METH-003 | From the first day, every working directory in a generated app has a guide, and `plumbwell guides check` fails when a guide is missing, incomplete or names something that does not exist | P0 | 1 |
| FR-METH-004 | The browser in a generated app reaches data only through the app's server, and a check fails when browser code imports a database client or names a database address | P0 | 1 |
| FR-METH-005 | A generated app's first OpenSpec change is its own set-up, with tasks ticked from `doctor` | P0 | 1 |
| FR-METH-006 | A library entry that brings a new practice brings its rule files, and adding or removing the entry rebuilds the app's rule set | P1 | 2 |
| FR-METH-007 | The conventions are a catalogue of one rule per file; `plumbwell conventions build` writes the index, the directory guides' conventions and the reference bodies from it, and a check fails when they are stale or over budget | P0 | 1 |
| FR-METH-008 | Every rule that can be checked has a `plumbwell check` subcommand. A failure names the rule, the place, the fault, the exact fix, the command to run again and the rule's body, and returns the same as data with `--json` | P0 | 1 |
| FR-METH-009 | The checks run from Git hooks before a commit and before a push, in continuous integration and in the Vercel build. A failed check blocks | P0 | 1 |
| FR-METH-010 | Hooks for each supported agent ship in a generated app by default. They call the same check commands and add no rule that exists nowhere else | P0 | 1 |

---

## 8. Provisioning in detail

### 8.1 Flow

`plumbwell setup` is a resumable sequence. Each step checks whether it is already satisfied.

1. **Supabase auth.** `supabase login` (browser flow; `--no-browser` prints a link instead;
   `--token` for environments with no browser).
2. **Choose organization.** Use the only one; ask if several.
3. **Create project.** `supabase projects create <name> --org-id … --region … --db-password …`
   with a generated password. Where that password is kept is a spike (§12.4). Region
   defaults to the nearest one.
4. **Wait for readiness** with a progress message; typical wait is a minute or two.
5. **Fetch keys**, write `.env.local`.
6. **Link and migrate.** Apply the starter migration; generate types.
7. **Vercel auth.** `vercel login`.
8. **Create and link the Vercel project** (`vercel link --yes --project <name>`, with `--scope`
   when the user has more than one team).
9. **Sync env vars** to production, preview, and development.
10. **Deploy.** Return the URL.
11. **Set Supabase Auth URLs** (site URL and redirect allow-list) to the deployed domain and
    `localhost`, or sign-in links will point at the wrong place.
12. **Register MCP servers** (Phase 2).

Step 11 is easy to miss and is a classic "auth works locally, breaks in production" failure.

### 8.2 Alternative: Vercel Marketplace (decision D1)

Vercel's Marketplace can create the Supabase project *through* Vercel: one account instead of
two, billing on the Vercel invoice, and env vars synced into the Vercel project automatically.

| | Direct (Supabase CLI + Vercel CLI) | Via Vercel Marketplace |
| --- | --- | --- |
| Accounts the user creates | Two | One (Supabase account is created and linked for them) |
| Env sync to Vercel | We do it | Automatic |
| Works without Vercel | Yes | No |
| Fully CLI-drivable | Yes | **Unclear.** Vercel documents `vercel integration add <name>`; Supabase's page says Marketplace projects "can only be created from the Vercel dashboard" |
| Custom domains for Supabase | Supported | Not supported |
| Ownership | Independent accounts | Supabase org tied one-to-one to the Vercel team |

**Decided 4 December 2026:** build the direct path for v1, because every step is verifiably scriptable and it
keeps the two services independent. Run a spike on the Marketplace path; if it is CLI-drivable
end to end, the one-account experience may be worth making the default later.

### 8.3 Environment variables

| Variable | Where it is used | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Browser and server | |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Browser and server | `sb_publishable_…`. Safe to expose. Replaces the `anon` key |
| `SUPABASE_SECRET_KEY` | Server only | `sb_secret_…`. Bypasses RLS. Replaces `service_role`. Marked sensitive on Vercel |

The 0.1.0 draft listed `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and
`DATABASE_URL`. Supabase documents the first two as legacy with deprecation in early 2027, so a
tool launching now should not teach them. `DATABASE_URL` is dropped per D3.

### 8.4 Environments

Decided by the owner on 4 December 2026: **two Supabase projects from the first day**,
development and production. Nothing done while building can touch real data. There is no
local database, because that needs Docker.

| Where the app runs | Database |
| --- | --- |
| On the person's machine, or in a cloud agent | Development |
| A Vercel preview | Development |
| Vercel production | Production |

- A migration is applied to development first. It reaches production as its own step, which
  shows what will change and asks for a yes.
- Vercel's settings carry the development keys for previews and the production keys for
  production; `doctor` checks that neither is crossed.
- **The cost:** the free plan allows two projects, so one app uses both. A person who wants a
  second app on the free plan must pause or delete a project, or pay. The set-up change says
  so before the second project is created.
- Supabase branching is the eventual better answer but is a paid feature.

### 8.5 MCP servers

| Server | URL | Auth | Scoping |
| --- | --- | --- | --- |
| Supabase | `https://mcp.supabase.com/mcp` | OAuth in browser on first use | `?project_ref=<ref>` limits it to this project and disables account-level tools; `?read_only=true`; `?features=…` |
| Vercel | `https://mcp.vercel.com` | OAuth in browser on first use | — |

Registration per agent: Claude Code via project-scope `.mcp.json`; Cursor via
`.cursor/mcp.json`; Codex via `codex mcp add` (user-level config, so it cannot be committed and
must be run on each machine by `plumbwell mcp install`).

Defaults: always project-scoped. Write access is allowed against the development project so the
agent can run migrations. The production project's MCP connection is read-only. Supabase's own guidance is to keep per-call approval on and not to point agents at
production data; the template follows it.

---

## 9. Platform support

### 9.1 Agents

Plumbwell is not built for one agent. These three are the ones tested first; any agent that
reads `AGENTS.md` and Agent Skills should work, and nothing may depend on a feature only one
of them has.

| Capability | Claude Code | Codex CLI | Cursor |
| --- | --- | --- | --- |
| Has a plugin system (for the optional wrapper) | Yes, with dependencies | Yes *(dependencies: verify)* | Yes *(verify)* |
| Reads `AGENTS.md` | Via `CLAUDE.md` import | Yes | Yes |
| Skills | `.claude/skills` | `.agents/skills` *(verify)* | *(verify)* |
| Project-level MCP config | `.mcp.json` | No (user-level) | `.cursor/mcp.json` |
| Session-start hook | Yes | *(verify)* | *(verify)* |
| Skill invocation | `/name` | `$name` *(verify)* | *(verify)* |

Cells marked *(verify)* are spikes for Phase 1 (§12). Where an agent lacks skills support
entirely, `AGENTS.md` carries a short index: "for X, read `.agents/skills/…/SKILL.md`".

### 9.2 Local vs. cloud agents

Cloud agents (Claude Code on the web, Codex cloud, background agents) run in a remote sandbox:
no browser on that machine, often a restricted network, and a container that is thrown away.

| Concern | Local agent | Cloud agent |
| --- | --- | --- |
| Browser OAuth | Works | Does not work on the sandbox. Use print-a-link flows where the CLI supports them, otherwise access tokens supplied through the platform's own secret settings |
| `.env.local` | Persists | Lost with the container. Pull from Vercel at session start (`vercel env pull`) |
| First-time provisioning | Supported | **PROPOSED: not supported in v1.** Provision locally once; cloud agents then work on the linked repo |

**Account-less first deploy.** In the first phase (decided 4 December 2026). Vercel supports `vercel deploy --temporary`: a live
production URL with no login, which expires unless claimed. It is step 4 of journey 4.1,
so the user sees their app on the internet before being asked to create anything. Caveats to
design around: it is unavailable in CI and in already-linked directories, the claim link is a
credential and must not be shown in shared contexts, and the app at that point has no database
(the starter page must look intentional without one).

### 9.3 Operating systems

macOS, Linux, and Windows (native PowerShell, not only WSL) are P0. Known Windows hazards to
test: symlinks, path separators in generated config, shell quoting when piping secrets, and
`npx` shims.

---

## 10. Guardrail and error catalog

Each entry maps a detectable condition to a concierge response. The catalog lives in the CLI so
it can be updated without changing skills.

| Condition | Detection | Response |
| --- | --- | --- |
| Supabase free project limit (two free projects per user across organizations) | Project-create error | Link to the projects list; steps to pause one; "say **retry**" |
| Supabase project paused (low activity over 7 days on the free plan) | Project status at session start | Link to the project; restore steps; offer to wait and re-check |
| Supabase project still starting | Readiness poll | Progress message; no user action |
| Vercel token expired or revoked | CLI auth error | Re-run login via concierge |
| Vercel: multiple teams | `link` cannot choose | Ask which, in plain words; remember the answer |
| Env var missing on Vercel but present locally (or the reverse) | `doctor` wiring check | Offer one-command sync |
| Wrong kind of key pasted | Format validation | Say which key was expected and where it sits on the page |
| Auth redirect goes to `localhost` in production | `doctor` checks Auth URL config | Fix automatically; explain in one sentence |
| Table without RLS | RLS audit | Block the build step; propose policies in the change |
| Port in use, stale `node_modules`, Node too old | Prerequisite and dev-server checks | Specific fix, never a raw trace |
| Hosting plan limits or terms relevant to launch | `plumb-launch` | Plain-English summary with links to the current pricing pages |

Limits and prices change. The catalog stores the link and the detection pattern, and quotes
numbers only where the source page is cited in §15.

---

## 11. Security and safety model

### 11.1 Rules in `AGENTS.md`

**Always requires an explicit human yes, each time:**

- Dropping or truncating tables, or any migration that deletes columns or data
- Deleting or pausing a Supabase project; deleting a Vercel project
- Anything that costs money: plan upgrades, paid add-ons, paid integrations
- Promoting to a custom production domain; changing DNS
- Rotating or deleting keys
- Force-pushing, or rewriting git history

**Never:**

- Print, log, or commit a secret; put one in a URL, a test fixture, or a commit message
- Use the secret key in client code, or disable RLS to "make it work"
- Create accounts, accept terms of service, or enter payment details on the user's behalf

### 11.2 Enforcement beyond prose

Instructions are advisory; models sometimes ignore them. Defense in depth:

| Layer | Mechanism |
| --- | --- |
| Git hooks | Before a commit and before a push, the checks run and a failure blocks, with a message that tells the agent the exact fix (FR-METH-008, FR-METH-009) |
| The Vercel build and continuous integration | The same checks, where a laptop cannot skip them |
| Agent hooks | Shipped by default for each supported agent: the same checks sooner, and a guard that stops a destructive command and asks the person. Where the agent supports them, deny rules for known destructive commands |
| CLI | `plumbwell` has no command that deletes cloud resources. Destructive SQL through `plumbwell` requires `--i-understand` plus an interactive confirmation that an agent without a TTY cannot give |
| MCP | Project-scoped; read-only against production |
| Repo | `.gitignore` for env files, `doctor` safety checks |
| Database | RLS on everything; the secret key is confined to one server-only module |

### 11.3 Threats considered

| Threat | Mitigation |
| --- | --- |
| Secret leaks into chat transcript | Terminal-first capture (FR-CONC-002); rotation guidance on fallback (FR-CONC-003) |
| Secret committed to git | Gitignore, pre-commit scan, `doctor` |
| Prompt injection via database content or web pages read over MCP | Project scoping, per-call approval left on, read-only for production, no account-level tools |
| Agent "fixes" a permission error by weakening RLS | RLS audit fails the build; `AGENTS.md` rule; plan must state access rules up front |
| Malicious or compromised third-party skill | Vendor skills pinned by version; `doctor` flags modified skill files |
| Supply chain of the CLI itself | Minimal dependencies; npm provenance on publish; lockfile in template |

---

## 12. Quality, metrics, and risks

### 12.1 Success metrics

| Metric | Target (v1) | How measured |
| --- | --- | --- |
| Time from first command to deployed URL, user with no accounts | Median under 15 min | Moderated tests |
| Setup completion rate (scaffold started → `doctor` all green) | Over 70% | Moderated tests and what people report |
| Human actions in the zero-to-deployed journey | At most 8 clicks, 0 file edits | Scripted walkthrough |
| Generated tables with RLS and policies | 100% | Eval suite |
| Feature requests where the agent planned before coding | Over 90% | Eval suite |
| Unassisted recovery from the cataloged errors | Over 80% | Eval suite with injected faults |

**Telemetry.** None for now (decided 4 December 2026). Plumbwell sends no usage data, and turns
off the telemetry of the tools it installs where they have a switch. Completion is learnt from
moderated tests and from what people report. The door stays open: if telemetry is added later
it is the owner's decision, opt-in, asked once in plain words, anonymous and step-level only
(which step, success or failure, error category, operating system, agent), never project
names, paths, prompts or code.

### 12.2 Testing strategy

| Layer | What | When |
| --- | --- | --- |
| Unit | CLI logic with injected I/O | Every commit |
| Template | Scaffold to a temp directory → install → typecheck → lint → build | Every commit, on macOS, Windows, Linux |
| Provisioning | Full `setup` against real Supabase and Vercel test accounts, then teardown | Nightly, and before release |
| Skill evals | Scripted agent sessions graded on behavior: planned first? RLS present? secret echoed? stopped at the human wall? | Before release, per supported agent |
| Usability | Moderated sessions with people who match the primary persona | Before each phase ships |

Skill evals matter most and are the least conventional. A skill is a prompt; the only test is
running it against real agents and grading the transcript and the resulting repo.

### 12.3 Risks

| Risk | Likelihood | Impact | Response |
| --- | --- | --- | --- |
| Vendor CLIs, flags, key formats, and dashboard URLs change under us | High | High | Nightly provisioning test; all links and patterns in one catalog; pin CLI versions in the template |
| Agents differ in skill and hook support, so behavior is inconsistent | High | Medium | `AGENTS.md` carries the essentials on its own; the rest is progressive enhancement; per-agent evals |
| Agents ignore guardrails | Medium | High | Enforcement layers in §11.2 that do not depend on obedience |
| Primary persona cannot get past installing Node or opening a terminal | Medium | High | Prerequisite concierge; lean on the agent the user already has to run commands |
| Vendors ship this themselves (bundled plugins, one-click starters already exist) | Medium | High | Stay a thin composition layer; differentiate on the cross-vendor concierge and the guardrails |
| Free-tier changes break the "free to start" promise | Medium | Medium | Catalog is updatable independently; never hard-code the promise |
| Template rots as Next.js and shadcn move | High | Medium | Template CI on a schedule, not only on commits |

### 12.4 Spikes (answer before or during Phase 1)

1. Skill discovery paths, invocation syntax, and hook support in Codex CLI and Cursor.
2. Can the Vercel Marketplace create a Supabase project entirely from the CLI?
3. Which login flows complete when the CLI is launched by an agent rather than a human shell,
   on each OS? (Browser opening, device codes, callback ports.)
4. Where should the generated database password live?
5. Exact non-interactive form of `vercel env add` for sensitive values on Windows shells.
6. Can Supabase Auth URL configuration be set from the CLI or Management API?
7. Does a session with both the Superpowers plugin and the in-repo copies of its skills see
   each skill twice, and does it matter?
8. Does `using-superpowers`, loaded from `AGENTS.md` rather than a hook, change behaviour as
   reliably in each agent?
9. Does `supabase test db --remote` run with no Docker at all?
10. Do the checks fit the Vercel build without slowing a deploy noticeably?
11. Which of Impeccable's rules block and which advise, and does the rendered scan work in
    each agent's cloud environment?
12. shadcn's own MCP server and skills: what they do, and whether they join the pinned set.

---

## 13. Decisions and open questions

Decisions are recorded in [`docs/build/decisions.md`](../build/decisions.md), with who made
each one and why. Questions still waiting on the owner are in
[`docs/build/open-questions.md`](../build/open-questions.md), each with the default the build
uses until it is answered. Where either file disagrees with this document, the file wins until
this document is revised.

The codes D1 to D12 used above are the question numbers in those files.

---

## 14. Roadmap

### Phase 1 — MVP: zero to deployed

**Scope:** `create-plumbwell` · template with auth and starter schema · `plumbwell setup`,
`doctor`, `secret set`, `env sync` · `AGENTS.md` with the routing table · OpenSpec initialised
and Superpowers' skills pinned · `plumb-concierge` and `plumb-status` skills ·
error catalog v1 · Claude Code as the reference agent, Codex and Cursor working via `AGENTS.md`.

**Exit criteria:**

- Journey 4.1 completes on macOS, Windows, and Linux from a machine with no accounts.
- Five people matching the primary persona complete it unaided; median under 15 minutes.
- Nightly provisioning test green for two consecutive weeks.
- No secret appears in any transcript, log, or commit in the eval suite.

### Phase 2 — Plan, build, and self-heal

**Scope:** MCP auto-wiring · RLS audit · debug loop · the review checklist ·
`plumbwell update` · full skill support in Codex and Cursor.

**Exit criteria:**

- Ten reference feature prompts each produce: an approved OpenSpec change, a migration with
  RLS, passing checks, a preview URL and an archived change, on all three agents, with no
  command typed by the user.
- Injected build and database faults are resolved without human help in over 80% of runs.

### Phase 3 — Connect and launch

**Scope:** `plumb-connect` for Stripe, Resend, an upload provider, and an AI provider, including
webhook setup · `plumb-launch` with the production split and custom domain.

**Exit criteria:**

- Each service goes from request to a verified working call with at most three human actions.
- `plumb-launch` produces a separate production database with data-safe migration steps.

### Later

Supabase branching for previews · team onboarding flows · more templates · cloud-agent
first-run · an optional web page that generates the one-line start command.

---

## 15. Sources

Facts about vendor behavior were checked against these pages on 2026-12-04. Anything marked
*(verify)* in the spec was not confirmed.

| Topic | Source |
| --- | --- |
| Skill format, `name`/`description` limits, directory conventions | <https://agentskills.io/specification> · <https://agentskills.io/client-implementation/adding-skills-support> |
| Publishable and secret keys; legacy key deprecation; env var names | <https://supabase.com/docs/guides/api/api-keys> |
| Supabase MCP URL, scoping parameters, security guidance | <https://supabase.com/docs/guides/getting-started/mcp> |
| Supabase skills and bundled plugin | <https://supabase.com/docs/guides/getting-started/ai-skills> · <https://supabase.com/docs/guides/ai-tools/plugins> |
| Free plan project limit | <https://supabase.com/docs/guides/platform/billing-on-supabase> |
| Free project pausing | <https://supabase.com/docs/guides/platform/free-project-pausing> |
| Marketplace integration, synced variables, limitations | <https://supabase.com/docs/guides/integrations/vercel-marketplace> · <https://vercel.com/docs/cli/integration> |
| Supabase CLI flags (`login`, `projects create`) | `supabase --help`, CLI 3.5.0 |
| Vercel CLI login, link, env | <https://vercel.com/docs/cli/login> · <https://vercel.com/docs/cli/link> · <https://vercel.com/docs/cli/env> |
| Account-less deploys | <https://vercel.com/docs/deployments/deploy-without-logging-in> |
| Vercel MCP | <https://vercel.com/docs/agent-resources/vercel-mcp> |
| Vercel skills | <https://vercel.com/docs/agent-resources/skills> |
| OpenSpec layout, workflow and skills | <https://github.com/Fission-AI/OpenSpec> · `openspec init` 2.2.0, run in this repository |
| Superpowers: licence, skills, what `using-superpowers` does | <https://github.com/obra/superpowers> |
| Installing skills across agents with a lock file | <https://github.com/vercel-labs/skills> · `npx skills add obra/superpowers`, run 4 December 2026 |
| Plugin dependencies in Claude Code | <https://code.claude.com/docs/en/plugin-dependencies> |
| Comparable projects | <https://github.com/alexpeclub/ai-coding-starter-kit> · <https://github.com/soumatheusgomes/vibe-coding-toolkit> · <https://github.com/Fission-AI/OpenSpec> |

Referenced but not reviewed for this version: Makerkit's agent docs, and the hosted builders
named in §2.3 (described from general knowledge, not from a current review).
