# Decisions

Answers to open questions, newest last. An entry here overrides the default written in
[`open-questions.md`](open-questions.md), in the product specification and in any proposal.

"Owner" means the owner said it. "Agent" means the working agent used its judgment because the
owner had not ruled; the owner can overturn any of those.

## From the owner

| Date | Decision | Affects |
|---|---|---|
| 4 Dec 2026 | This repository is set up the way the owner's WildSignal repository is: a guide (`AGENTS.md`) in every working directory with a checker, the product specification under `docs/spec/` with stable requirement IDs, decisions and open questions under `docs/build/`, OpenSpec for all work, light testing, pinned versions, a secret scan and a dependency audit | Everything |
| 4 Dec 2026 | OpenSpec is part of what VibeStack sets up in a generated app. This settles question D8 | Spec 6.2, 7.1, 7.2a |
| 4 Dec 2026 | VibeStack combines Superpowers and OpenSpec. The generated `AGENTS.md` says how the agent uses them, so the person does not have to invoke much | Spec 6.2 |
| 4 Dec 2026 | This repository builds everything VibeStack ships: the command-line tools, the agent plugins, the skills, the template, the library, and the organisation around them | Layout |
| 4 Dec 2026 | VibeStack works with any agent harness. It uses published protocols; nothing may depend on one agent. Settles D13 | Spec 5.1, 9.1 |
| 4 Dec 2026 | Superpowers is a dependency, and VibeStack's files name its skills directly | Spec 6.2, 7.2a |
| 4 Dec 2026 | No example feature in the skeleton for now. Set the organisation up to grow into a library of DevOps and best practices, not a component library. Settles part of D14 | Spec 7.5 |
| 4 Dec 2026 | The person sees OpenSpec minimally, in a way that teaches them | Spec 6.4, FR-FLOW-013 |

## Agent's calls

| Date | Question | Decision | Why | Affects |
|---|---|---|---|---|
| 4 Dec 2026 | Supabase key names | Publishable and secret keys (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`), not `anon` and `service_role` | Supabase documents the old keys as legacy, deprecated in early 2027 | Spec 8.3 |
| 4 Dec 2026 | Is health state stored | No. `vibestack doctor` computes it each time; only project identity is committed | Stored state goes stale when a token expires or a project pauses | Spec 5.3, 5.4 |
| 4 Dec 2026 | With OpenSpec shipped, are `/vibe-plan` and `/vibe-build` still needed | No. The generated `AGENTS.md` routes a request to the OpenSpec and Superpowers skills; VibeStack's own skills cover only setup, status, the stack's rules and connecting services | Follows from the owner's two decisions above | Spec 6.2, 7.1 |
| 4 Dec 2026 | How Superpowers is a dependency without depending on one agent | Its skills are installed into the generated app's `.agents/skills/` at a pinned commit by the `skills` installer, recorded in `skills-lock.json`. A plugin for an agent whose format has dependencies (Claude Code's does) declares it there too. This replaces the earlier call that it be installed per person | A plugin manifest is one agent's format, not a published protocol; Agent Skills are. Tried on 4 Dec 2026: the installer copied two Superpowers skills and wrote the lock | Spec 6.2, 7.2a |
| 4 Dec 2026 | What a library entry is | An Agent Skill: when to use it, how to apply it as an OpenSpec change, a plain explanation, and any files | It is the published format, so any agent can use an entry and it can be installed alone | Spec 7.5, `library/` |
| 4 Dec 2026 | Where VibeStack's own skills are written | Once, in `skills/`, and copied from there into the template and each plugin | One source for several destinations | `skills/`, `plugins/` |
| 4 Dec 2026 | Does the fleet workflow (orchestrator, generated build plan, path ownership) start now | Not yet. OpenSpec and the guides are in place; the build plan is a hand-written draft until the specification settles | There is nothing to run in parallel before the skeleton is agreed | `docs/build/build-plan.md` |
| 4 Dec 2026 | Requirement IDs | `FR-SCAF-`, `FR-FLOW-`, `FR-CONC-` with three digits; an ID is never reused | So an OpenSpec change can cite one requirement | Spec 6 |
