# A conventions catalogue for generated apps: what the research supports

Written 4 December 2026 from four pieces of research in this folder: [`nextjs-and-vercel.md`](nextjs-and-vercel.md), [`supabase.md`](supabase.md), [`rule-catalogues.md`](rule-catalogues.md) and [`hooks.md`](hooks.md). This is a proposal for the owner. Nothing here is decided, and no catalogue has been built.

## Conclusion

1. **A stored catalogue is the right idea, and there is a proven shape for it**: one rule per file, as Vercel's and Supabase's best-practice skills do. We add what theirs lack: a stable id, a one-line summary, where the rule applies, its source, and its check.
2. **The always-read text must stay small.** The published guidance is under 200 lines; Vercel measured that a skill waiting to be triggered did nothing, while a short index in `AGENTS.md` worked. So each rule has a one-line summary that goes in a guide, and a body the agent opens when it works in that area.
3. **A rule without a check is advice.** Every catalogue surveyed is advice only. About two thirds of the rules proposed below can be checked by a script, a lint rule or Supabase's own database advisors. Those checks are what the hooks should run.
4. **The research found one real problem with a rule we had written as absolute**: "the browser never talks to the database". How the server reaches the database decides whether that is enforced or only a habit. It needs the owner's decision (question 1 below).

## The catalogue

**Where it lives.** A working directory in this repository, `conventions`, holding one file per rule. It ships to a generated app as the references of a skill, and a command assembles the app's rule set from it.

**A rule file.**

```
---
id: data-rls-on-every-table      # stable; the prefix is the area
title: Row Level Security on every table
summary: Every table has Row Level Security on, switched on in the migration that creates it.
tier: always | directory | on-demand
scope: supabase/migrations       # the directory guide that receives it
impact: critical | high | medium
source: https://supabase.com/docs/guides/security/production-checklist
checked: 2026-12-04
check: advisor 0013              # a lint rule, a script, an advisor, or "none"
record: 0002                     # a decision record, if there is one
added_by: base                   # or the library entry that brings it
---
Why (two or three plain sentences). An incorrect example. A correct one. How to verify.
```

**How an app's rule set is assembled**, by `vibestack conventions build`, the same way every time:

| Tier | Where its summary goes | When the agent reads it |
|---|---|---|
| always | The index in `docs/conventions.md`, which the root guide names | Every session |
| directory | The "Conventions" section of the guide of the directory in `scope` | When it works in that directory |
| on-demand | Nowhere; the body is found through a skill | When the task calls for it |

The full bodies sit in the skill's reference folder. The files the command writes are generated: never edited by hand, and a check fails when they are stale.

**Budgets, failed by a check:** the root guide under 200 lines; the always tier at most 25 rules; a directory guide under 150 lines.

**Growing.** A library entry carries its own rule files, marked with the entry's name. Adding the entry runs the build again, so the index, the guides and the checks stay in step, and removing it takes them out. An app's own rule (a decision the person made) is a file in the app, built in the same way.

## The proposed base set

47 rules: 23 always, 24 in a directory's guide. "Check" names how it is held; "advisor" is Supabase's database advisor, run by one command.

### Always (every session)

| Id | Rule | Check | Source |
|---|---|---|---|
| `work-change-first` | New behaviour starts as an OpenSpec change the person has agreed to; a small fix takes the short path | Script | Decision record 0002 |
| `work-small-changes` | One change does one thing, on its own branch, merged within a day or two | Partly | Google; trunk-based development; DORA |
| `work-checks-before-done` | Run the checks before saying work is done, and say what ran | Hook, CI | Superpowers |
| `work-record-decisions` | A choice that is costly to reverse gets a decision record in the same change | Partly | Nygard |
| `work-plain-commits` | A commit message is one plain sentence: what changed and why | No | Conventions here |
| `struct-by-feature` | Code lives under its feature; a feature never imports another feature; imports flow one way | Lint on import paths | bulletproof-react; Feature-Sliced Design |
| `struct-one-place-each` | Reads, writes, shared interface parts and helpers each have one fixed place | Path list | Next.js project structure |
| `bff-browser-never-reaches-data` | The browser asks the app's own server; it never talks to the database or to an outside service | Boundary script | Newman; Next.js data security |
| `bff-server-only-layer` | Database code and secrets live in one server-only layer; every file in it starts `import 'server-only'` | Search and build | Next.js data security |
| `bff-check-at-the-data` | Every read and every write checks who is asking, inside the function itself, never only in a page or the proxy | Partly | Next.js authentication; OWASP |
| `bff-least-data` | Send the browser only the fields it shows; never a raw row | No | Next.js |
| `change-validate-input` | Every write validates its input with a schema on the server | Partly | Next.js forms; OWASP |
| `change-own-the-thing` | A write takes an id and the change, and reads ownership again on the server | No | Next.js server actions |
| `data-migrations-only` | The database changes only through migration files; never by hand in a dashboard | Drift check | Supabase; Fowler |
| `data-rls-on-every-table` | Every table has Row Level Security on, switched on in the migration that creates it | Advisor 0013; migration parse | Supabase |
| `data-add-then-remove` | Add first, remove later: never rename or drop in the release that stops using it | Partly | Fowler, Parallel Change |
| `data-destructive-needs-yes` | SQL that deletes data or a column is shown to the person and needs a yes | Command guard | Product specification 11.1 |
| `secret-never-in-code` | No key in code, a test, a log, a message or a commit; settings files are ignored by Git | Secret scan | OWASP; Twelve-Factor |
| `secret-public-prefix` | Only truly public values start `NEXT_PUBLIC_`; the secret key never does | Search | Next.js; Supabase |
| `err-plain-to-people` | A person sees a plain sentence; the detail goes to the server log, with nothing personal in it | Partly | OWASP |
| `err-expected-as-values` | An expected failure is returned as a value; an exception means a bug | Partly | Next.js error handling |
| `dep-exact-and-needed` | Exact versions, a committed lockfile, and a library only when a change needs it | Script | Twelve-Factor; Vercel |
| `docs-check-before-relying` | Read the installed version's documentation before using a Next.js, Supabase or Vercel API | No | Next.js guide for agents |

### In a directory's guide

| Id | Guide | Rule | Check |
|---|---|---|---|
| `data-policy-names-role` | `supabase` | Every policy names its role | SQL |
| `data-policy-select-uid` | `supabase` | `(select auth.uid())`, never the bare call | Advisor 0003 |
| `data-policy-per-operation` | `supabase` | One policy per operation; an update has `using` and `with check` | SQL |
| `data-policy-never-true` | `supabase` | Never `using (true)`; never `user_metadata` in a policy | Advisors 0024, 0015 |
| `data-grants-explicit` | `supabase` | Grant per table in its migration; nothing to the signed-out role unless the table is public on purpose | SQL |
| `data-views-and-functions` | `supabase` | Views use `security_invoker`; `security definer` functions stay out of exposed schemas | Advisors 0010, 0011 |
| `data-names` | `supabase` | snake_case; plural tables, singular columns, `<singular>_id` | SQL |
| `data-types` | `supabase` | `timestamptz`, `text`, `numeric`; a primary key and a comment on every table | Advisor 0004; SQL |
| `data-index-keys` | `supabase` | Index every foreign key and every column a policy filters on | Advisor 0001 |
| `data-advisors-clean` | `supabase` | The security advisors pass before a migration is committed | Advisors |
| `data-new-migration-command` | `supabase` | Make a migration file with the command, never by hand | File name |
| `auth-library-only` | `src/lib/supabase` | Sign-in goes through Supabase's library; no hand-made sessions | Dependency |
| `auth-claims-not-session` | `src/lib/supabase` | Server code trusts `getClaims()` or `getUser()`, never `getSession()` | Search |
| `auth-one-proxy` | `src` | One `proxy.ts` that refreshes the session and only redirects; never the only defence | File; search |
| `auth-no-cached-signed-in` | `src/app` | A signed-in page is never cached | Partly |
| `key-new-style` | `src/lib` | Publishable and secret keys; never a key starting `eyJ` | Search |
| `key-secret-one-module` | `src/lib/supabase` | The secret key is used in one server-only module that never carries a person's cookies | Lint on import |
| `change-actions-thin` | `src/server` | Writes are thin `'use server'` files that hand the work to the data layer; they are for changes, not reads | Path; directive |
| `change-handlers-for` | `src/app` | A Route Handler is for a webhook, a callback, a large upload or a file that needs a check; never called by the app's own server code | Partly |
| `ui-primitives-and-tokens` | `src/components` | Use the design system's parts and theme tokens; no raw colours | Lint |
| `ui-client-at-the-leaf` | `src/components` | `'use client'` only on interactive leaf files | Partly |
| `ui-next-parts` | `src/app` | `Link`, `next/image`, `next/font`; an error page and a not-found page exist | Lint; file |
| `env-three-places` | `docs` | Which address and which database local, preview and production use; settings are pulled, never copied by hand | Doctor |
| `env-redeploy-on-change` | `docs` | A changed setting needs a new deploy | Doctor |

### Left to library entries

Each of these needs an account, a paid plan or a service the skeleton does not have, so the rule arrives with the entry that sets it up: a policy test per table (needs a local database) · previews on their own database (branching is paid) · scheduled database dumps · your own mail server and the launch sign-in settings · rate limits on sign-in and costly endpoints · Deployment Protection settings · error tracking.

## What the owner needs to decide

1. **How does the app's server reach the database?** This decides what "the browser never talks to the database" means.

   | | With the signed-in person's session | With the secret key only |
   |---|---|---|
   | Is Row Level Security doing real work? | Yes: it is the lock, and the app's own checks are the second | No: it is bypassed; the app's code is the only lock |
   | Can a signed-in person's browser call the database directly? | Yes, and get exactly what the policies allow them | No |
   | What an agent's forgotten check costs | Nothing leaks; the policy still holds | Data leaks |

   **Recommended: the person's session.** The users we serve are the ones whose agent will one day forget a check, and then the policy still holds. The price is that the rule becomes "the app's code never queries from the browser" (held by the boundary check) and not something the database refuses. Closing that last gap, as WildSignal does with a proof the server sends, can be a later library entry. This would settle questions D3 and D20.
2. **The sanctioned exceptions to "everything through the app's server".** The Next.js documentation recommends two: a webhook or callback arrives at a Route Handler, and a large file goes from the browser straight to storage with an address the server issues. Recommended: accept both, written into the rule.
3. **Primary keys.** Supabase's style guide says an identity number; its skill says a UUID where an id is exposed. Recommended: a UUID everywhere, since ids appear in addresses and a number invites guessing the next one.
4. **A policy test per table.** Supabase recommends it and it is the one test that guards real data, but it needs a local database, which needs Docker. Recommended: the advisors in the base set, the tests as a library entry.
5. **Commit messages.** Recommended: a plain sentence, no typed prefixes. Conventional Commits is built for libraries and versions.
6. **Is 23 always-read rules the right size?** It fits the published budget. Fewer would be followed better; the candidates to move down a tier are `work-plain-commits`, `err-expected-as-values` and `bff-least-data`.

## What this means for hooks

The hooks research recommends that every check be one `vibestack check` subcommand, run by Git hooks before a commit and a push, again in continuous integration and in the Vercel build, with agent-specific hooks as thin optional adapters. The "Check" columns above are the list of those subcommands: the secret scan, the boundary script, the import-path lint, the migration parse, the advisors, the generated-file and budget checks, the guides check and OpenSpec validation.

The owner ruled on 4 December 2026 (`docs/build/decisions.md`): a failed check blocks, the checks run in the Vercel build, the agent adapters ship by default, "no code without an open change" blocks with a flag to bypass, and the destructive-command guard is in the first phase.

**What a check says when it fails** follows from the first ruling, and belongs in every rule file as a field of its own (`fix`). A failure is written for the agent that will read it:

```
check: data-rls-on-every-table        FAILED
where: supabase/migrations/20261204_add_recipes.sql, line 3
what:  The table "recipes" is created without Row Level Security.
fix:   Add "alter table public.recipes enable row level security;" and one
       policy per operation, in this same file. Then run: vibestack check rls
read:  .agents/skills/vibestack-conventions/references/data-rls-on-every-table.md
```

The rule's id, the place, the fault, the exact fix, the command to run again and the rule's body. With `--json` the same fields are returned as data.

## Answered by the owner, 4 December 2026

All six questions above are answered as recommended and recorded in `docs/build/decisions.md`: the person's session; both exceptions; a UUID everywhere; the policy tests as a library entry; plain commit messages; 23 always-read rules.

The owner added one rule: **nothing may depend on Docker.** The Supabase command's database commands (`db advisors`, `db push`, `test db`, `gen types`) run against the local database unless `--remote` is passed, which targets the linked project (checked 4 Dec 2026 in the command's own documentation; `--linked` is the older spelling). So every check that touches the database passes `--remote`. Still to try: whether `test db --remote` runs with no Docker at all, since older versions ran the test runner in a container.

