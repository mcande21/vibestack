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

## Agent's calls

| Date | Question | Decision | Why | Affects |
|---|---|---|---|---|
| 4 Dec 2026 | Supabase key names | Publishable and secret keys (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`), not `anon` and `service_role` | Supabase documents the old keys as legacy, deprecated in early 2027 | Spec 8.3 |
| 4 Dec 2026 | Is health state stored | No. `vibestack doctor` computes it each time; only project identity is committed | Stored state goes stale when a token expires or a project pauses | Spec 5.3, 5.4 |
| 4 Dec 2026 | With OpenSpec shipped, are `/vibe-plan` and `/vibe-build` still needed | No. The generated `AGENTS.md` routes a request to the OpenSpec and Superpowers skills; VibeStack's own skills cover only setup, status, the stack's rules and connecting services | Follows from the owner's two decisions above | Spec 6.2, 7.1 |
| 4 Dec 2026 | How Superpowers reaches a generated app | It is installed into the person's agent during setup, not copied into the repository, and the app works by `AGENTS.md` alone without it | It is a plugin with a different install command per agent; a teammate or a cloud agent may not have it | Spec 6.2, 7.2a |
| 4 Dec 2026 | Does the fleet workflow (orchestrator, generated build plan, path ownership) start now | Not yet. OpenSpec and the guides are in place; the build plan is a hand-written draft until the specification settles | There is nothing to run in parallel before the skeleton is agreed | `docs/build/build-plan.md` |
| 4 Dec 2026 | Requirement IDs | `FR-SCAF-`, `FR-FLOW-`, `FR-CONC-` with three digits; an ID is never reused | So an OpenSpec change can cite one requirement | Spec 6 |
