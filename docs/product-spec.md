# Product Requirements Document (PRD): VibeStack CLI & Agent Plugin

**Version:** 0.1.0 (Draft)  
**Target Audience:** Vibe Coders, Non-Technical Builders, Curious Creators, AI Coding Agents (Claude Code, OpenAI Codex, Cursor)  
**Core Stack:** Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, Supabase (Postgres + Auth), Vercel  

---

## 1. Executive Summary & Vision

**VibeStack** is a dual-layer developer tool—combining a **Zero-Config CLI** with a **Stateful Agent Plugin**—designed to give vibe coders a production-ready, scalable web application foundation from their very first prompt.

Unlike traditional boilerplates that leave beginners stranded in configuration files, or closed browser builders that lock users into proprietary ecosystems, VibeStack runs directly inside modern agent environments (Claude Code, OpenAI Codex, Cursor). Its defining feature is a **"Human-in-the-Loop Concierge" architecture**: when a setup step requires human action (account creation, OAuth login, third-party API keys), the plugin instructs the AI agent to pause coding, act as a plain-English onboarding guide with exact deep links, accept pasted secrets directly in chat, and automatically wire them into local and cloud environments.

---

## 2. Target Users & Core Problems

* **Primary Persona (The Vibe Coder):** Has strong product ideas and knows how to prompt AI agents, but gets blocked by terminal errors, `.env` configuration, database schemas, Row-Level Security (RLS), and deployment pipelines.
* **Core Pain Points:**
  1. **Setup Friction:** Creating accounts, finding API keys, and wiring Supabase + Vercel manually before writing a single line of app logic.
  2. **Architectural Drift:** Without guardrails, AI agents invent inconsistent folder structures, bypass database security, or generate messy UI components.
  3. **The "Human Wall":** When an agent hits an auth wall or missing third-party key, it dumps technical stack traces instead of guiding the user through the 3 clicks needed to unblock it.

---

## 3. System Architecture: The "CLI + Plugin" Split

VibeStack separates physical infrastructure automation from conversational agent behavior.

| Layer | Component | Responsibility |
| :--- | :--- | :--- |
| **The CLI** | `npx create-vibestack` | **Infrastructure & Scaffolding.** Checks system prerequisites, triggers browser OAuth flows, provisions Supabase & Vercel projects, writes `.env.local`, scaffolds the Next.js + shadcn/ui + typed API foundation, and registers MCP servers. |
| **The Plugin** | `.agents/` & `.claude/` | **Agent Brain, Guardrails & Concierge UX.** Lives inside the repository so any cloud or local AI agent automatically loads architecture rules, spec-first workflows, and interactive human onboarding skills. |

---

## 4. Functional Requirements

### 4.1 Automated Capabilities (Zero-Friction Out of the Box)
* **One-Command Scaffolding:** Initializes Next.js (App Router), TypeScript, Tailwind CSS, a locked-in design system (`shadcn/ui` pre-configured with core primitives), and a strict, typed data-access layer (Server Actions / tRPC).
* **Programmatic Project Provisioning:** Once authenticated, uses the Supabase CLI/Management API and Vercel CLI to create cloud projects, wait for database readiness, fetch `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `DATABASE_URL`, and populate `.env.local` and Vercel environment variables.
* **MCP Server Auto-Wiring:** Configures local Model Context Protocol (MCP) connections for Supabase and Vercel so the agent can inspect live schemas, run SQL migrations, and read deployment logs directly.
* **Spec-First Architecture Loop (`/plan` -> `/build`):** Forces the agent to translate user prompts into a plain-English feature spec, database schema, and RLS policy plan for user approval before generating application code.
* **Self-Healing Debug Loop:** Teaches the agent to query Vercel build logs and Supabase Postgres errors autonomously and propose fixes without requiring the user to copy-paste stack traces.

### 4.2 Human-in-the-Loop Concierge Skills (Bridging Human Boundaries)
Because security, billing, and browser CAPTCHAs prevent full automation of account creation and third-party keys, the plugin provides **Concierge Skills** that turn the agent into an interactive guide:

1. **Stateful Health-Check Engine (`/status` / Auto-Boot):**
   * Runs a lightweight check whenever a session starts (`[x] Git`, `[ ] Supabase Auth`, `[ ] Vercel Linked`, `[ ] Initial Schema`).
   * Instructs the agent on the exact next human or automated step required rather than letting the agent fail mid-task.
2. **Zero-to-One Account Concierge (`/setup-accounts`):**
   * Detects missing Supabase or Vercel authentication.
   * Provides the exact sign-up deep link (e.g., `https://supabase.com/dashboard/sign-up`), instructs the user to use 1-click GitHub OAuth, and triggers `supabase login` / `vercel login` as soon as the user confirms.
3. **Deep-Linked Secret & API Key Injection (`/connect-service`):**
   * When a user requests integrations (e.g., Stripe payments, Resend emails, OpenAI), the agent scaffolds the integration code, pauses, and provides the exact dashboard URL to copy the key (e.g., `https://dashboard.stripe.com/test/apikeys`).
   * Accepts the pasted key directly in chat, appends it safely to `.env.local` (verifying `.gitignore` coverage), and syncs it to Vercel via `vercel env add`.
4. **Free-Tier & Billing Guardrails:**
   * Detects common limits (such as Supabase's 2-project free tier cap) and gives the user the exact dashboard link (`https://supabase.com/dashboard/projects`) with step-by-step instructions to pause an old project and reply `"retry"`.
5. **Guided Live Preview QA (`/review`):**
   * After deploying a Vercel preview URL, generates a plain-English 3-step manual test checklist tailored to the newly built feature so the human can verify visual taste and user flow on mobile/desktop.

---

## 5. Repository & Plugin Structure

```text
my-vibe-app/
├── .agents/
│   ├── skills/
│   │   ├── concierge-onboarding/SKILL.md   # Deep-link account & env key wizard
│   │   ├── spec-architect/SKILL.md         # Plan-first DB schema & RLS enforcement
│   │   ├── supabase-patterns/SKILL.md      # Safe queries, migrations, & RLS rules
│   │   ├── vercel-deploy-qa/SKILL.md       # Preview deployments & human QA checklists
│   │   └── ui-design-system/SKILL.md       # Strict shadcn/ui + Tailwind token usage
│   └── state.json                          # Tracks onboarding & infra setup state
├── .claude/                                # Symlinked or mirrored commands for Claude Code
├── AGENTS.md                               # Universal agent constitution & safety rules
├── CLAUDE.md                               # Claude Code entry-point pointer
├── src/
│   ├── app/                                # Next.js App Router pages & layouts
│   ├── components/ui/                      # Pre-installed shadcn/ui design system
│   ├── lib/supabase/                       # Pre-wired client, server, & admin helpers
│   └── server/api/                         # Typed API / Server Action boundary
└── .env.local                              # Auto-populated & gitignored
```

---

## 6. Non-Goals & Safety Guardrails (v1)

* **No Automated Account Creation:** The CLI will not attempt to bypass CAPTCHAs or Terms of Service to create accounts programmatically; it relies on the Concierge UX + OAuth.
* **Destructive Action Locks:** Agents are strictly prohibited by `AGENTS.md` from dropping production tables, deleting Supabase projects, or promoting to custom production domains without explicit human confirmation.
* **No Secret Echoing:** When a user pastes an API key into chat, the agent must inject it into `.env.local` and Vercel immediately without printing the raw key back in subsequent messages.

---

## 7. Phased Roadmap

* **Phase 1 (MVP):** CLI scaffolder (`Next.js + Tailwind + shadcn/ui`), Supabase & Vercel OAuth automation, `.env.local` auto-sync, and core `AGENTS.md` + `concierge-onboarding` skill.
* **Phase 2 (Spec & MCP Integration):** Pre-wired Supabase & Vercel MCP servers, `/plan` spec-first workflow, and automated RLS policy generation.
* **Phase 3 (Third-Party Concierge Library):** One-prompt concierge skills for Stripe, Resend, UploadThing, and OpenAI key injection + webhook configuration.

---

## 8. Sources & Referenced Ecosystem Links

* **Agent Skills Open Standard:** [Agent Skills Specification](https://agentskills.io/home) — Standardized `SKILL.md` format for cross-agent capability packaging.
* **Spec-Driven AI Workflows:** [OpenSpec](https://openspec.dev/) — Spec-first planning and change-proposal workflows for AI coding agents.
* **Official Infrastructure Agent Skills:**
  * [Supabase Agent Skills](https://supabase.com/features/agent-skills) — Official Postgres, RLS, and schema design rules for AI agents.
  * [Vercel Agent Skills](https://vercel.com/docs/agent-resources/skills) — Official React/Next.js architecture, accessibility, and deployment skills.
* **Reference Open-Source Kits & Toolkits:**
  * [AlexPEClub AI Coding Starter Kit](https://github.com/alexpeclub/ai-coding-starter-kit) — Next.js + Supabase + shadcn/ui starter with `.claude/` sub-agents and workflows.
  * [Makerkit AI Agentic Development Docs](https://makerkit.dev/docs/next-supabase-turbo/installation/ai-agents) — SaaS starter architecture integrating `AGENTS.md` and Supabase/Vercel agent skills.
  * [Vibe Coding Toolkit](https://github.com/soumatheusgomes/vibe-coding-toolkit) — Bootstrap repository for `.agents/skills/` across Claude Code and Codex.
* **Hosted Vibe Coding Benchmarks:**
  * [Lovable](https://lovable.dev/), [Bolt.new](https://bolt.new/), [v0 by Vercel](https://v0.dev/), [Replit](https://replit.com/), and [Base44](https://base44.com/) — Browser-based full-stack app builders representing the closed-platform UX benchmark.
