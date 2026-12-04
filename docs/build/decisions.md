# Decisions

Answers to open questions, newest last. An entry here overrides the default written in
[`open-questions.md`](open-questions.md), in the product specification and in any proposal.

"Owner" means the owner said it. "Agent" means the working agent used its judgment because the
owner had not ruled; the owner can overturn any of those.

## From the owner

| Date | Decision | Affects |
|---|---|---|
| 4 Dec 2026 | This repository is set up the way the owner's WildSignal repository is: a guide (`AGENTS.md`) in every working directory with a checker, the product specification under `docs/spec/` with stable requirement IDs, decisions and open questions under `docs/build/`, OpenSpec for all work, light testing, pinned versions, a secret scan and a dependency audit | Everything |
| 4 Dec 2026 | OpenSpec is part of what Plumbwell sets up in a generated app. This settles question D8 | Spec 6.2, 7.1, 7.2a |
| 4 Dec 2026 | Plumbwell combines Superpowers and OpenSpec. The generated `AGENTS.md` says how the agent uses them, so the person does not have to invoke much | Spec 6.2 |
| 4 Dec 2026 | This repository builds everything Plumbwell ships: the command-line tools, the agent plugins, the skills, the template, the library, and the organisation around them | Layout |
| 4 Dec 2026 | Plumbwell works with any agent harness. It uses published protocols; nothing may depend on one agent. Settles D13 | Spec 5.1, 9.1 |
| 4 Dec 2026 | Superpowers is a dependency, and Plumbwell's files name its skills directly | Spec 6.2, 7.2a |
| 4 Dec 2026 | No example feature in the skeleton for now. Set the organisation up to grow into a library of DevOps and best practices, not a component library. Settles part of D14 | Spec 7.5 |
| 4 Dec 2026 | The person sees OpenSpec minimally, in a way that teaches them | Spec 6.4, FR-FLOW-013 |
| 4 Dec 2026 | A generated app's `openspec/` starts with getting the full system set up: accounts, configuring Supabase and Vercel | Spec 7.5, FR-METH-005 |
| 4 Dec 2026 | The first library entries are the basics a good foundation needs. Settles D16 | Spec 7.5 |
| 4 Dec 2026 | All of Superpowers' skills are installed. Settles D17 | Spec 7.2a |
| 4 Dec 2026 | A library entry is fetched with the `skills` installer from this repository. Settles D15 | Spec 7.5 |
| 4 Dec 2026 | Agent-neutral from the start: no plugin for one agent comes first. Settles D18 | Decision record 0001 |
| 4 Dec 2026 | The building method is written down where agents read it: decision records, a conventions document (naming, coding, backend for the frontend, DevOps and architecture conventions), named in the guides. The aim is enterprise building methods carried by tools, skills and well-placed files | `docs/conventions.md`, `docs/decisions/`, spec 7.6 |
| 4 Dec 2026 | A generated app has a guide in every working directory, and the guides check, from the first day. Settles D19 | Spec 7.6, FR-METH-003 |
| 4 Dec 2026 | Research what good foundational conventions are for this use case before fixing them, and consider a stored list of conventions an agent draws on to build an app's rule set | `docs/research/` |
| 4 Dec 2026 | A failed check blocks the commit; it does not only warn. Every failure carries a message written for the agent: what is wrong, where, and the exact fix, so the agent fixes it and runs the check again. A warning is ignored; a block with a clear fix is corrected in one more turn | `docs/research/hooks.md`; the check commands |
| 4 Dec 2026 | The checks also run in the Vercel build. A deploy must not carry what a commit would have refused | `docs/research/hooks.md` |
| 4 Dec 2026 | The agent adapters (hooks for one agent) are proactive: shipped in the generated app by default. They still only call the same check commands, never a rule that exists nowhere else. Earlier feedback for whichever agent the person uses, without asking them | Decision record 0001; `docs/research/hooks.md` |
| 4 Dec 2026 | "No code without an open change" is strict: the commit is blocked. A flag bypasses it for a small fix. The method holds by default and the short path stays open | FR-FLOW-004 |
| 4 Dec 2026 | The destructive-command guard is in the first phase. It is the one rule with no full agent-neutral equivalent | Spec 11.1 |
| 4 Dec 2026 | The app's server reaches the database with the signed-in person's session (the publishable key and their cookie), so Row Level Security is the real lock and the app's own checks are the second. "The browser never talks to the database" is a rule of the app's code, held by the boundary check. The secret key is used in one server-only module that never carries a person's cookies. This settles questions D3 and D20 | Spec 7.4; `docs/research/conventions-catalogue.md` |
| 4 Dec 2026 | Two exceptions to "everything through the app's server": a webhook or callback arrives at a Route Handler, and a large file goes from the browser straight to storage with an address the server issues | Spec 7.4 |
| 4 Dec 2026 | Every primary key is a UUID | Generated app's conventions |
| 4 Dec 2026 | Nothing Plumbwell ships may depend on Docker: it is hard to set up in agents' cloud environments. Database commands run against the hosted project with the Supabase command's own flag (`--remote`). A policy test per table is a library entry, not part of the base set, and runs the same way | Spec 8, 9; every `supabase` command |
| 4 Dec 2026 | A commit message is one plain sentence; no typed prefixes | Generated app's conventions |
| 4 Dec 2026 | The base set keeps its 23 always-read rules | `docs/research/conventions-catalogue.md` |
| 4 Dec 2026 | Hallmark is a library entry, for the public landing page; it is not part of the base set | Spec 7.5; `docs/research/frontend-design-tools.md` |
| 4 Dec 2026 | The skeleton's front end: an app shell, an account page, error, not-found, loading and empty states, one worked form and one worked list, dark mode from the first day, and a style page in development | Spec 7.5 |
| 4 Dec 2026 | The app's look lives in `DESIGN.md` (Google's format), written at set-up from a few plain questions; the theme tokens are generated from it | Spec 7.5 |
| 4 Dec 2026 | Impeccable ships in the skeleton, pinned, with telemetry off; its detector is one of the checks. Vercel's `web-design-guidelines` is the review before a deploy. Plumbwell writes no design guidance of its own beyond the stack's rules | Spec 7.2, 7.5 |
| 4 Dec 2026 | D1: Supabase is provisioned directly with its own command-line tool, not through the Vercel Marketplace | Spec 8.1, 8.2 |
| 4 Dec 2026 | D2: a secret is captured by a hidden terminal prompt first; pasting into chat is a fallback the agent discloses | Spec 6.3 |
| 4 Dec 2026 | D4: both. The vendors' skills and MCP servers are always installed in the app as pinned pieces, so every agent works; where a person's agent supports a vendor's bundled plugin, the concierge offers it as well | Spec 7.2 |
| 4 Dec 2026 | D5: a live address before any account exists (Vercel's temporary deployment) is in the first phase | Spec 4.1, 9.2; FR-SCAF-010 |
| 4 Dec 2026 | D6: Plumbwell's own skills are prefixed `plumb-` | `skills/` |
| 4 Dec 2026 | D7: two databases from the first day, development and production. This uses both of the free plan's projects on one app | Spec 8.4 |
| 4 Dec 2026 | D9: the in-app command was first to be a scoped package, because the npm name of the product's first name, VibeStack, was taken. Replaced by the renaming below | Spec 5.1 |
| 4 Dec 2026 | D10: no telemetry now, with the door left open. If it is added later it is opt-in, anonymous and step-level only, and the owner decides when. This replaces the same day's first answer, "never" | Spec 12.1 |
| 4 Dec 2026 | D11: the licence is decided later. The repository stays private and nothing is published until then | Root guide |
| 4 Dec 2026 | D12: a generated app uses npm | Template |
| 4 Dec 2026 | **The product is named Plumbwell**, locked for now. It was VibeStack. Reasons: `vibestack` and `create-vibe-stack` are taken on npm, every domain for the old name is registered, and "vibe" tells the people we want (non-technical people building real software, not marketing sites) that this is for throwaway work. Domains, the npm name, the GitHub repository's name and a trademark check are the owner's to do later | Everything |
| 4 Dec 2026 | GitHub is required, and set-up walks the person through all of it: an account, a repository, the agent's access and Vercel's connection | Spec 4.1, 8.1; FR-SCAF-009 |
| 4 Dec 2026 | The agent merges a change's pull request when every check is green, without asking. A merge updates a staging address on the development database and never what real users see | Spec 4.2; FR-SHIP-001 |
| 4 Dec 2026 | Going live is a separate "ship it" that the person says: the agent shows what will change, applies the database changes to production and puts the staged version live | Spec 4.3; FR-SHIP-002 |
| 4 Dec 2026 | Undo puts the previous version of the app back live; the database is not reversed, and data is fixed by a new change | Spec 4.3; FR-SHIP-003 |
| 4 Dec 2026 | Cloud first. We bet a person opens their agent in whatever repository is to hand without thinking about it, so the agent's first job is to assess where it is and choose the path. Set-up is designed for a cloud agent, with the local machine as the easier case. This replaces "first-time set-up on a local machine only" | Spec 4.1, 5.5, 9.2; FR-SCAF-013, FR-SCAF-014 |
| 4 Dec 2026 | In a cloud agent a secret goes into the agent's own secret settings, and sign-ins use links. The hidden terminal prompt remains the way on a local machine; chat paste is the disclosed last resort in both | Spec 6.3; decision record 0010 |
| 4 Dec 2026 | The first session is reward first: assess, scaffold, the look, a temporary live address, and only then the accounts | Spec 4.1 |
| 4 Dec 2026 | Two time targets: live at a temporary address in under 5 minutes, fully set up in under 30. This replaces 15 minutes | Spec 3.1, 12.1 |
| 4 Dec 2026 | Supabase's test email is dealt with at the first "ship it": `doctor` warns, and the concierge offers the email entry | Spec 4.3; FR-SHIP-004 |
| 4 Dec 2026 | The skeleton has a role on each profile (member or admin) and the access-rule pattern for it. Teams and organisations are a library entry | Spec 7.5 |
| 4 Dec 2026 | Payments, file uploads, email and AI features are library entries built in the order people need them and released as each is ready. This replaces "phase 3" | Spec 7.5, 14 |
| 4 Dec 2026 | Plumbwell owns a marked set of files in an app (its skills, the base rules, the checks and hooks, marked sections of the guides) and `plumbwell update` replaces only those, as an OpenSpec change the person can refuse | Spec 7.7; FR-SCAF-012 |
| 4 Dec 2026 | A check is bypassed only with the person's yes, after the agent has said what is skipped and why, and the bypass is written into the change. The secret scan and the access-rule checks cannot be bypassed | Spec 7.7 |
| 4 Dec 2026 | How long an agent keeps trying to pass a check is left to the agent; there is no fixed limit | Spec 4.2 |
| 4 Dec 2026 | Plumbwell relies on each agent's own environment for what it already manages (secrets above all, also network access, permissions, service sign-ins and session start) and embraces that; it says what is needed and checks it is there | Decision record 0011; spec 3.3, 6.3 |
| 4 Dec 2026 | A web preview is the agent's own business: each agent shows the running app by its own method. What Plumbwell ships is intentionally vague about how an agent's environment does such things: it names the outcome and tells the agent to use its own way, so native features are encouraged and the text stays agent-neutral | Decision record 0011; `docs/conventions.md` section 7 |
| 4 Dec 2026 | The first phase is laid out as OpenSpec changes, each linked to an issue on GitHub, ordered so that independent changes can be built at the same time. The plan includes research on testing: how to set up an environment and a method for quick iteration | `docs/build/roadmap.json`, `openspec/changes/` |

## Agent's calls

| Date | Question | Decision | Why | Affects |
|---|---|---|---|---|
| 4 Dec 2026 | Supabase key names | Publishable and secret keys (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`), not `anon` and `service_role` | Supabase documents the old keys as legacy, deprecated in early 2027 | Spec 8.3 |
| 4 Dec 2026 | Is health state stored | No. `plumbwell doctor` computes it each time; only project identity is committed | Stored state goes stale when a token expires or a project pauses | Spec 5.3, 5.4 |
| 4 Dec 2026 | With OpenSpec shipped, are `/plumb-plan` and `/plumb-build` still needed | No. The generated `AGENTS.md` routes a request to the OpenSpec and Superpowers skills; Plumbwell's own skills cover only setup, status, the stack's rules and connecting services | Follows from the owner's two decisions above | Spec 6.2, 7.1 |
| 4 Dec 2026 | How Superpowers is a dependency without depending on one agent | Its skills are installed into the generated app's `.agents/skills/` at a pinned commit by the `skills` installer, recorded in `skills-lock.json`. A plugin for an agent whose format has dependencies (Claude Code's does) declares it there too. This replaces the earlier call that it be installed per person | A plugin manifest is one agent's format, not a published protocol; Agent Skills are. Tried on 4 Dec 2026: the installer copied two Superpowers skills and wrote the lock | Spec 6.2, 7.2a |
| 4 Dec 2026 | What a library entry is | An Agent Skill: when to use it, how to apply it as an OpenSpec change, a plain explanation, and any files | It is the published format, so any agent can use an entry and it can be installed alone | Spec 7.5, `library/` |
| 4 Dec 2026 | Where Plumbwell's own skills are written | Once, in `skills/`, and copied from there into the template and each plugin | One source for several destinations | `skills/`, `plugins/` |
| 4 Dec 2026 | Does the fleet workflow (orchestrator, generated build plan, path ownership) start now | Not yet. OpenSpec and the guides are in place; the build plan is a hand-written draft until the specification settles | There is nothing to run in parallel before the skeleton is agreed | `docs/build/build-plan.md` |
| 4 Dec 2026 | What "openspec starts with set-up" means exactly | The app arrives with one open change, `set-up-project`, whose tasks are the set-up steps; archiving it writes the first specs. It replaces the earlier idea of specs written in advance | It teaches the whole method on work the person needs anyway, and the specs then describe what was really done | Spec 7.5 |
| 4 Dec 2026 | Does the method apply to this repository or to generated apps | Both. This repository has its own conventions and records; the template carries its own, written with the template | We test the method on ourselves first | Decision record 0006 |
| 4 Dec 2026 | Is "every guide names the conventions" enforced | Yes, by the guides check | A rule with no check is forgotten | `scripts/guides/rules.mjs` |
| 4 Dec 2026 | Requirement IDs | `FR-SCAF-`, `FR-FLOW-`, `FR-CONC-` with three digits; an ID is never reused | So an OpenSpec change can cite one requirement | Spec 6 |
| 4 Dec 2026 | Which database do previews use, now that there are two | Development. Production is used only by Vercel's production deployment | A preview is unfinished work and must not touch real data | Spec 8.4 |
| 4 Dec 2026 | What the renaming changes besides the product's name | The commands are `create-plumbwell` and `plumbwell`; the in-app package is `plumbwell`, unscoped, since the name is free; the app's folder is `.plumbwell`; Plumbwell's own skills are prefixed `plumb-`. Research notes were renamed too, except where they state a fact about the old name | One name everywhere, so nothing has to be translated | Everything |
| 4 Dec 2026 | A known weakness of the name | Plumbing businesses in several countries use "Plumbwell", and a maker of plumbing fittings has a United States trademark filing for it, for pipe goods and not software. No software product was found using it. Not legal advice; to check before any release | So the owner decides with the facts in view | `docs/build/open-questions.md` |
| 4 Dec 2026 | Who is an app's first admin | The first person to sign up | Someone must be, and at that moment there is only the owner | Spec 7.5 |
| 4 Dec 2026 | What the staging address is | The main branch's deployment, on the development database. How it is kept apart from production on Vercel's free plan is a spike | "Merge when green" needs somewhere safe to land | Spec 8.4, 12.4 |
| 4 Dec 2026 | Exit criteria while testing is light | Walked through by hand; the scheduled provisioning test and the evaluation suite wait for the owner | The specification asked for suites the repository's testing rule defers | Spec 14 |
| 4 Dec 2026 | Where the roadmap lives | `docs/build/roadmap.json` is the one source; the build plan and the GitHub issues are written from it by `scripts/roadmap/` | Three copies kept by hand drift; a check can hold one | `docs/build/build-plan.md`, `scripts/roadmap` |
| 4 Dec 2026 | Whether research is an OpenSpec change | Yes, with `skip_specs: true` and no delta specs | One list of work and one way to pick it up; OpenSpec allows a change that alters no behaviour | `openspec/AGENTS.md` |
| 4 Dec 2026 | How the draft plan's larger lines were cut | Provisioning became five changes (the frame, GitHub, Supabase, Vercel, the agent's connections); hooks became the runners and the agents' hooks; the assessment left the scaffolder; the catalogue left its build command | A change is one session and one pull request, and smaller ones can be built side by side | `docs/build/roadmap.json` |
| 4 Dec 2026 | What the testing research may add | Documents only. No test tool or suite is added until the owner rules on the decision record that `research-test-architecture` drafts | The root guide keeps testing light until the owner says otherwise | `openspec/changes/research-test-architecture` |
