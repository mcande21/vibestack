# A fast loop for the template app

Research for the change `research-test-app-loop`, done on 4 December 2026 in a cloud agent's Linux container (4 processors, 15 GB of memory, Node.js 22.23.5, no Docker running). There was no Supabase account to try against. Every answer below says whether it was **tried** or is **from documentation, not tried**.

## Conclusion

An agent can work on the template in seconds, with no Docker and, for most of the work, no Supabase project at all.

- **Save a file, see the page: 0.2 seconds** in an open browser, 0.5 seconds for a fresh picture of the page. Tried.
- **Type-check, lint, unit tests, access-rule tests and a build: about 13 seconds in all**, after an install of 10 to 16 seconds once in a session. Tried.
- **Access rules can be tested for real in 2 to 3 seconds** with a Postgres that runs inside the test process (PGlite). The tests found a real hole in the trial's first migration: a member could make themself an admin. Tried.
- **`supabase test db` needs Docker**, even with `--remote`. Tried against a database address, not against a hosted project. The product specification's section 7.4 says policy tests run through the Supabase command against the hosted project; as far as could be tried, they cannot.
- **`supabase db push`, `db advisors`, `gen types` and `db reset` do not need Docker.** Each ran in under a second against the in-process database. Tried against a database address, not against a hosted project.

## Recommendation

Three tiers, cheapest first. Each proves something the one before cannot.

| Tier | Proves | Needs | Time | When |
|---|---|---|---|---|
| 1. In place, no database | The app starts, type-checks, lints and builds; pure logic is right; the page looks right signed out | Nothing but an install | 0.2 s to see a change; about 13 s for every check | Every save, and every commit |
| 2. In-process Postgres | A table's rules hold for a stranger, a member and an admin; the advisors find no table without rules | One development dependency (27 MB), no network | 2 to 3 s | Every commit that touches a migration |
| 3. One shared development project on Supabase | Sign-in works; a signed-in page shows the right rows through the real Data API | A project from the owner, and two secrets in the agent's environment | Not known: not tried | On demand, and before a merge that touches sign-in or data |

What this rules out:

- **A project for each session.** The free plan allows two active projects for a person, and one app already uses both (from documentation).
- **A schema for each session.** It is not true to production, and sign-in accounts are shared anyway (from documentation; see question 2).
- **Supabase branching.** It needs the Pro plan and is billed by the hour outside the spend cap (from documentation).
- **Relying on `supabase test db`.** It needs Docker.

What it costs: a small stand-in for what a Supabase project already has (the roles and `auth.uid()`, about fifteen lines of SQL) that Plumbwell must keep true to the real thing. Tier 2 does not pass through the Data API or sign-in, so tier 3 is still needed before a release.

## What was used

| Tool | Version |
|---|---|
| Next.js (Turbopack), made with `create-next-app` | 16.5.0 |
| React | 19.3.1 |
| TypeScript, in the trial app | 5.9.3 |
| ESLint, with `eslint-config-next` | 10.16.0 |
| Vitest | 5.1.2 |
| PGlite (`@electric-sql/pglite`); it reports Postgres 19.0 | 0.6.1 |
| pgTAP for PGlite (`@electric-sql/pglite-pgtap`) | 0.1.1 |
| A socket in front of PGlite (`@electric-sql/pglite-socket`) | 0.3.1 |
| Supabase command-line tool, from npm | 3.5.0 |
| Playwright with Chromium, already in the container | 1.63.0 |

The trial app: the `create-next-app` default (TypeScript, Tailwind, ESLint, App Router), plus one page that lists two people, one module of role decisions and validation, and one migration for a `profiles` table with a role, Row Level Security, per-column grants and two policies. All of it was in the scratch area. Nothing was committed and nothing is left running.

## 1. Running the template in place

**Answer: yes. Tried**, in a stand-in folder `templates/default` under a copy of this repository's `package.json`, `pnpm-workspace.yaml` and `pnpm-lock.yaml`. The real `templates/default` was not touched, because another change is building it.

The app installed with `npm ci`, started, type-checked, linted and built where it sat. Next.js gave no warning about the second lock file above it. The repository's own tools already leave the folder alone: it is not in the pnpm workspace, Biome skips it, and the root Vitest setting does not include it.

| Step | Time |
|---|---|
| `npm ci`, packages already in npm's cache | 9.3 to 10.5 s |
| `npm ci`, empty cache | 16.3 s |
| Size of `node_modules` | 502 MB bare; 738 MB with Vitest and PGlite |

Four things must be true of the template for this to work. Each was met in the trial.

1. **`next dev` writes to `AGENTS.md`.** Next.js 16.5 adds and keeps up two blocks of its own in the `AGENTS.md` beside the app, and makes the file again if it is deleted. Tried: text added by hand was kept, and a deleted file came back. In the template that file is a product file. Either the blocks are part of the shipped file, or the template sets `agentRules: false` (read in the documentation inside the `next` package; not tried).
2. **`tsc` fails on a fresh copy until types are generated.** The error was `Cannot find name 'LayoutProps'`. `next typegen` fixes it in 0.3 seconds. The template's type-check command must run it first.
3. **The app must start with no setting present.** In place there is no Supabase address or key. The first page must show a plain "not connected yet" state, which the specification's section 9.2 already asks for.
4. **What running leaves behind must be ignored by Git:** `.next`, `next-env.d.ts`, `tsconfig.tsbuildinfo`, `node_modules`.

One more thing found: `create-next-app` asks for `@types/node` version 20, and Vitest 5 refuses to install beside it. Version 22 fixed it.

**Filled in at scaffold time and not before:** the package name; the app's name in page titles; the look in `DESIGN.md` and the tokens made from it; the settings file with the Supabase address and publishable key; the link to the Supabase projects and to Vercel; the Git history. Each needs a working default in the template, because a file with a blank to fill will not type-check. So the scaffold command replaces real default values; it does not fill tokens.

Another change is adding a check that copies the template to a fresh folder and installs it there. That proves the copy is clean and takes about a minute. Working in place is for the loop while building. The two do different jobs.

## 2. A database with no Docker

**Answer: an in-process Postgres for the access rules, and one shared development project for everything else.** The in-process option was tried. Everything about a remote project is from documentation, not tried.

| Option | How true to production | Ready in | Emptied by | Free plan |
|---|---|---|---|---|
| One shared development project | The real thing: Data API, sign-in, grants. But two sessions at once see each other's rows and migrations | Already there; a paused project must be restored by a person first | `supabase db reset --remote`, which asks for a yes each time | Uses one of the two projects. Paused after about a week of low use |
| A project for each session | The real thing, and alone | Not known; not tried | Deleting it, which needs a person's yes | Not possible: two active projects for a person, across all their organisations |
| A schema for each session in one project | Poor. A schema must be added to the project's "exposed schemas" setting and granted by hand; the app's client must be told the schema; migrations name `public`; sign-in accounts are shared by all schemas | Seconds | Dropping the schema | Allowed, but it shares the one project |
| In-process Postgres (PGlite) | Good for rules: real Postgres roles, grants, policies and functions. No Data API, no sign-in, a stand-in for the `auth` schema, and a different Postgres version from the hosted one (not checked which) | 2.1 to 2.7 s; 0.4 to 0.6 s from a saved copy | Nothing: each run starts empty, and each test is rolled back | Not needed |

From documentation, read 4 December 2026, not tried:

- The free plan gives two active projects, counted across every organisation where the person is an owner or administrator. A paused project does not count.
- A free project with too little database activity in a week is paused. The owner gets a warning by email about a week before.
- Branching needs the Pro plan. A branch costs from $0.01344 an hour and is not covered by the spend cap.
- A custom schema reaches the Data API only after it is added to "Exposed schemas" in the project's settings and granted to the roles.

Tried with the Supabase command, version 3.5.0, pointed at the in-process database through a socket, with no Docker running:

| Command | Result | Time |
|---|---|---|
| `db push --remote=<address>` | Applied the migration | 0.70 s |
| `db advisors --remote=<address>` | Found the table with no Row Level Security (0013) and the table with no policy (0008) in a faulty migration; found nothing in the good one | 0.69 to 0.93 s |
| `gen types --remote=<address>` | Printed TypeScript types | 0.87 s |
| `db reset --remote=<address>` | Emptied the database and began to apply migrations. It also removed the stand-in `auth` schema, so the migration then failed; that is expected on a database that is not a Supabase project | 0.72 s |
| `test db --remote=<address>` | Connected, turned on pgTAP, then stopped: "failed to connect to the docker API" | 0.8 s |
| `db query --remote=<address> -f <file>` | Refused a file with more than one statement | 0.8 s |

Two more things the tool said:

- **It will not change a remote database for an agent without `--yes`.** Run by an agent, `test db`, `db push` and `db reset` each stopped with "Confirmation required ... ask the user before re-running with --yes". This fits the rule that nothing is dropped without the person's yes, and it means an agent cannot empty the shared project unasked.
- **`db advisors` is to be retired** in favour of a new command, `supabase issues`. The specification and the conventions name `db advisors`.

## 3. Access-rule tests

**Answer: the fastest true test runs the app's own migration in an in-process Postgres and asks as each person. Tried: 2 to 3 seconds in all.**

How it works: start PGlite; run the stand-in SQL (the roles `anon`, `authenticated` and `service_role`, an `auth.users` table, and `auth.uid()` reading the same setting Supabase uses); run the migration; add three people. Each test opens a transaction, sets the role and the person's identity, runs one query, and rolls back. A stranger is the `anon` role. A member and an admin are the `authenticated` role with different identities.

| Step | Time |
|---|---|
| Start PGlite, first time in a process | 2.1 to 2.7 s |
| Start PGlite again in the same process | 1.2 s |
| Start from a saved copy with the schema already in (4.5 MB) | 0.4 to 0.6 s |
| Apply the stand-in, the migration and three people | 12 ms (127 ms with pgTAP) |
| Eight tests | 28 ms |
| The whole run, as one Vitest file | 2.0 to 3.1 s |

**The test earned its keep.** The first migration granted `update` on the whole table. The test "a member cannot make themself an admin" failed: the policy let a member change their own row, and the role is in that row. Granting `update` on the name column only fixed it. A check that only reads the migration file for "has Row Level Security and a policy" passes both versions.

**Two forms were tried, and both work:**

- Vitest tests that send SQL. Eight tests, 28 ms.
- A pgTAP file in the form Supabase's documentation gives (`begin`, `plan`, `set local role`, `throws_ok`, `finish`, `rollback`), run in-process with the pgTAP build for PGlite. Five tests, 22 to 39 ms. The same file would run under `supabase test db` on a machine that has Docker.

The pgTAP file is the better form to keep: it is the one Supabase documents, and it is not tied to PGlite. The owner has ruled that a policy test for each table is a library entry for a person's app; this finding is about testing the template itself, and it is also a way for that library entry to work with no Docker.

**What this test does not prove:** that the Data API returns the same rows; that sign-in gives a person the identity the policy expects; that the stand-in matches a real project. The truer and slower test asks through the app's own client, signed in as each test account, against the shared development project (question 4). From documentation, not tried.

**On `spike-supabase-automation`.** That spike has not reported. Its question 1 was partly tried here: `test db --remote` needs Docker, and `db push`, `db advisors` and `gen types` do not, against a database address. It still has to try the same against a hosted project, where the tool may take another road.

## 4. Signed-in people in a test

**Answer: make each test account with the admin call, already confirmed, and sign in with a password. From documentation, not tried.**

- `auth.admin.createUser` with `email_confirm` set to true makes a confirmed account and sends no email (Supabase's JavaScript reference). It needs the secret key, so it belongs in a test set-up script, never in the app's code.
- The built-in mail sends two emails an hour for the whole project, and only to members of the organisation's team. Any test that makes Supabase send an email will meet that limit. Tests therefore never use the sign-up form to make an account.
- Signing in with a password counts against the token limit: 150 requests in 5 minutes for one network address. Sign-ups and sign-ins through the public forms are limited to 30 in 5 minutes for one address.
- So: keep a small fixed set of accounts in the development project (an admin and two members; a stranger is simply signed out), make them once, sign in once in a run, and reuse the session.
- "The first person to sign up is the admin" can be tested again and again only where the database starts empty. That is tier 2, where it is a trigger on `auth.users` and the stand-in has that table.
- Turning "Confirm email" off in the development project would let the sign-up form be tested end to end. Supabase's documentation warns that anyone can then sign up with an address they do not own. Not recommended as the default.

Not known: whether a cloud agent shares its network address with other sessions, which would make the per-address limits tighter than they look.

## 5. Seeing the app

**Answer: a script drives a browser and takes a picture, where the environment has a browser. Tried in this environment only.**

| Step | Time |
|---|---|
| `next dev` ready | 0.46 to 0.50 s |
| First request for a page (it is compiled on demand) | 2.4 to 2.8 s |
| The same page again | 50 to 58 ms |
| Start Chromium | 0.08 to 0.29 s |
| Load the page in it | 0.43 to 0.55 s |
| Take the picture | 28 to 45 ms |
| Save a file, change visible in the open browser | 0.18 to 0.21 s (five runs) |
| Save a file, start a new browser, load, take a picture | 0.51 to 0.52 s |

The picture showed the page as a person would see it, with Next.js's small development badge in a corner.

Three ways, in the order an agent should reach for them:

1. **For the person: the environment's own web preview**, as decision record 0011 says. Not tried; it is the person's screen, not the agent's.
2. **For the agent: a picture from a script-driven browser, where one exists.** This container had Playwright and Chromium already. Plumbwell did not install them and should not make the template depend on them: decision record 0011 says a browser is used when present and never required.
3. **Everywhere: fetch the page and read the HTML**, and the deployed preview address. Fetching worked here (the timings above). It shows structure and text, not the look.

**Which works in each supported cloud environment is not answered.** Only this one was tried. It belongs to `spike-cloud-agents`.

## 6. What is pure logic here

**Tried:** four unit tests of role decisions and name validation ran in 0.55 to 0.86 seconds in all (119 ms inside Vitest).

Can be unit-tested under today's rule, if written as plain functions that take values and return values:

- Validation of what a form sends: the schemas, and the message beside each field.
- Role decisions: who may see or change what, as the app's second lock.
- Turning a Supabase error into a plain message.
- Reading and checking the settings (`lib/env.ts`): what is missing, and what must never start `NEXT_PUBLIC_`.
- Making theme tokens from `DESIGN.md`, and the contrast sum.
- Deciding whether an address to return to after sign-in is safe.
- The check that reads migration files for Row Level Security and a policy: its rules are text in, findings out.

Cannot, under today's rule:

- **The policies themselves.** They need a Postgres. The in-process test has no network, account, child process or browser, and takes 2 to 3 seconds, but it is not pure logic. Whether it is allowed is the owner's ruling.
- Server Actions and queries end to end: they need cookies, the request, and the Data API.
- The session refresh in the proxy file.
- Sign-up, sign-in and sign-out.
- How a page looks.

This works only if actions stay thin: read the input, call a pure function to decide, call the database, return. A decision written inside an action cannot be unit-tested.

## 7. Time

**From saving a file to seeing the result, now** (all tried, warm):

| What | Now | Proposed target |
|---|---|---|
| Change visible in an open browser | 0.2 s | Under 1 s |
| Fresh picture of the page | 0.5 s | Under 2 s |
| Unit tests of pure logic | 0.6 to 0.9 s | Under 2 s |
| Type-check (`next typegen`, then `tsc`) | 0.3 s + 1.5 to 2.0 s | Under 5 s |
| Lint (ESLint) | 1.2 to 1.4 s | Under 5 s |
| Access-rule tests, in-process | 2.0 to 3.1 s | Under 5 s |
| Build (`next build`) | 6.2 s clean; 3.3 s with its cache | Under 20 s |
| Every check above, one after another | About 13 s (a sum; they were not run as one command) | Under 30 s |
| Install, once in a session | 10 to 16 s | Under 30 s |
| Start the built app and answer the first request | 0.36 s + 0.17 s | |

These are for a very small app. The skeleton will have about fifteen components and several pages, so expect the type-check, lint and build to grow. Measure again when it exists.

**`pnpm check` today takes 4.0 seconds** (run for this research; it passed).

What belongs in `pnpm check`, as a proposal for `research-test-architecture` and the owner:

- **In:** the template's type-check, lint, unit tests and in-process access-rule tests, in place: about 7 seconds, and only when the template's packages are installed. That would take `pnpm check` to about 11 seconds.
- **In, if the owner accepts about 6 seconds more:** the build.
- **Out:** the install; the copy-to-a-fresh-folder check (about a minute); anything that reaches the hosted project; anything that needs a browser.

## What could not be tried, and what the owner must provide

| Not tried | Needs |
|---|---|
| Any command against a hosted project: `db push`, `db advisors`, `gen types`, `db reset`, `test db`, `db query` with `--remote` | A development project on Supabase, and an access token for it in the agent's secret settings. `spike-supabase-automation` needs the same |
| Making test accounts and signing in as them; the limits in practice | The same project, and its secret key in the agent's secret settings |
| A signed-in page, seen and tested through the real Data API | The same |
| How long a project takes to be ready, and to empty | The same |
| Whether the stand-in for the `auth` schema and roles matches a real project | The same, once |
| Seeing the app in the other supported cloud environments | A session in each; `spike-cloud-agents` |
| The real `templates/default` in place | The change that builds it to finish |

## Sources

Read on 4 December 2026 through the documentation tool, unless marked tried.

| Fact | Where |
|---|---|
| `test db --remote` needs Docker; `db push`, `db advisors`, `gen types`, `db reset` do not; an agent needs `--yes`; `db advisors` is to be retired for `supabase issues` | Tried, and `supabase <command> --help`, command-line tool 3.5.0 |
| The pgTAP form of a policy test | <https://supabase.com/docs/guides/database/postgres/row-level-security> · <https://supabase.com/docs/guides/database/postgres/testing-row-level-security> |
| An account made by the admin call gets no email | <https://supabase.com/docs/reference/javascript/auth> (`createUser`) |
| Built-in mail: two an hour, team members only; "Confirm email" off | <https://supabase.com/docs/guides/auth/testing-auth-flows> |
| Sign-in limits | <https://supabase.com/docs/guides/auth/rate-limits> |
| Two free projects; paused ones do not count | <https://supabase.com/docs/guides/platform/billing-on-supabase> · <https://supabase.com/docs/guides/platform/billing-faq> |
| Pausing after a week of low use | <https://supabase.com/docs/guides/platform/free-project-pausing> |
| Branching: Pro plan, price, outside the spend cap | <https://supabase.com/docs/guides/deployment> · <https://supabase.com/docs/guides/platform/manage-your-usage/branching> |
| Custom schemas and the Data API | <https://supabase.com/docs/guides/api/using-custom-schemas> |
| `next dev` keeps blocks in `AGENTS.md`; `agentRules`; `next typegen` | Tried, and the documentation shipped inside the `next` package, 16.5.0 |
| PGlite, its pgTAP build and its socket | Tried; the packages' own README files |

## Proposed edits

Not made by this research. Each is for the owner or for the change named.

**Product specification, section 7.4** ("No `DATABASE_URL` and no Docker"):

- Take "policy tests" out of the list of things that run through the Supabase command against the hosted project. Say: policy tests run in an in-process Postgres with no Docker; `supabase test db` needs Docker (tried, tool 3.5.0, against a database address).

**Product specification, section 7.3** (the Row Level Security row) and wherever `db advisors` is named:

- Note that the tool says `db advisors` will be retired for `supabase issues`.

**Product specification, section 12.4, spike 10:**

- Mark it: "Tried against a database address on 4 December 2026: no, it needs Docker. To confirm against a hosted project in `spike-supabase-automation`."

**Product specification, section 15**, new rows:

| Topic | Source |
|---|---|
| Which Supabase commands need Docker with `--remote`; the yes an agent must give | `supabase <command> --help` and trials, CLI 3.5.0, `docs/research/testing-app-loop.md` |
| Policy tests in pgTAP | <https://supabase.com/docs/guides/database/postgres/row-level-security> · <https://supabase.com/docs/guides/database/postgres/testing-row-level-security> |
| Test accounts without email; mail and sign-in limits | <https://supabase.com/docs/reference/javascript/auth> · <https://supabase.com/docs/guides/auth/testing-auth-flows> · <https://supabase.com/docs/guides/auth/rate-limits> |
| Branching plan and price | <https://supabase.com/docs/guides/platform/manage-your-usage/branching> |
| Custom schemas | <https://supabase.com/docs/guides/api/using-custom-schemas> |
| In-process Postgres | The `@electric-sql/pglite` package and its README, 0.6.1, tried |
| Next.js writes to `AGENTS.md`; `next typegen` | Documentation inside the `next` package, 16.5.0, tried |

**`docs/build/open-questions.md`**, new rows:

| Question | Why it matters | Default if unanswered |
|---|---|---|
| May the access-rule tests run in an in-process Postgres (PGlite, a development dependency of the template), although they are not pure logic? | They are the only true test of a policy with no Docker and no account, and take 2 to 3 seconds | No: today's rule stands, and only pure logic is tested |
| Is there one shared development project on Supabase for agents working on Plumbwell, and who keeps it awake? | Sign-in and signed-in pages cannot be tried without it | None: those are walked through by hand |
| Does the shipped `AGENTS.md` carry Next.js's own blocks, or does the template turn them off? | `next dev` rewrites the file in a person's app either way | Turned off, so the file is only ours |
| Do the template's checks join `pnpm check` (about 7 seconds more, 13 with the build)? | Keeps the template from breaking unseen | No: they stay a separate command |

**`docs/build/roadmap.json`:** no dependency changes. `research-test-app-loop` did not wait for `spike-supabase-automation`; the spike should now confirm the Docker finding against a hosted project.

**Change `spike-supabase-automation`:** add to question 1 that it was tried against a database address here, with the results above, and that only the hosted road remains. Add to question 2 the in-process answer as the leading option. Add: try `supabase issues` beside `db advisors`.

**Change `research-test-architecture`:** its "app loop" layer is two layers by these findings: the app in place with no database, and the in-process access-rule tests. The hosted development project is a third, on demand.

**Change `add-template-app`** (being built now), for its author to weigh: run `next typegen` before `tsc`; pin `@types/node` to version 22 if Vitest 5 is used; decide `agentRules`; make sure the app starts with no setting present.

**Change `add-test-harness`:** nothing until the owner rules on the rows above.
