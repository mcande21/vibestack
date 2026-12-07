# Proposal: Sign-in and the first table

Tracked in: [mcande21/vibestack#21](https://github.com/mcande21/vibestack/issues/21)

## Why

The skeleton has to prove the whole chain works: a browser, a signed-in person, and a database whose access rules hold (spec 7.5). Sign-in and the first table are also the pattern every later feature copies, so they must be right: the server reaches the database as the signed-in person, which makes Row Level Security the real lock even when an agent forgets a check in the app's code (spec 7.4; decision record 0007).

## What Changes

- Sign up, sign in, sign out and a protected page that a signed-out person cannot open (FR-SCAF-007).
- Three Supabase clients in `src/lib/supabase`: a browser client that may only sign in and out, a server client that carries the person's session cookie with the publishable key, and an admin client in one server-only module that never carries a person's cookies (spec 7.3, 7.4).
- The starter migration in `supabase/migrations`: a `profiles` table tied to accounts, a UUID primary key, a role of member or admin, Row Level Security on, policies, and grants to the signed-in role only. The first person to sign up becomes the admin (FR-SCAF-006; spec 7.5).
- The access-rule pattern for an admin, one query in `src/server/queries`, one action in `src/server/actions` with its input checked by a schema, and the generated types in `src/types/database.ts`.
- The migration is written so that set-up can apply it to the development and the production database alike (FR-SCAF-006; decision record 0009). Applying it is `add-setup-supabase`.

Requirements covered: FR-SCAF-006, FR-SCAF-007. Phase: 1.

## Capabilities

### New Capabilities

- `auth`: how a person signs up, signs in and out, and what a signed-out person cannot reach.
- `starter-schema`: the first table, its roles and the access rules every later table copies.

### Modified Capabilities

- None.

## Impact

- `templates/default`: `src/lib/supabase`, `src/app` (sign-up, sign-in, the protected home), `src/server`, `src/types`, `supabase/migrations`, and `src/lib/env.ts` (which settings these pages need).
- Guides affected: `templates/AGENTS.md` (layout and "Testing here").
- Design waits on: `spike-supabase-automation`, for how the migration, the generated types and the access-rule tests are run against a remote project with no Docker.

## Out of scope

- Creating the Supabase projects and applying the migration to them: `add-setup-supabase`.
- The layouts, the account page and the user menu: `add-app-shell`. This change ships bare pages.
- Teams and organisations: a library entry.
- An email service for real users: offered at the first "ship it" (`add-ship-and-undo`).
- The check that fails a table without Row Level Security: `add-checks`.

## Needs from the owner

- A Supabase project to build and try against. The same one `spike-supabase-automation` used will do.

## Open questions

- D3 (the data access layer): answered. Server Actions, `supabase-js` with the signed-in person's session, generated types; no ORM, no tRPC, no `DATABASE_URL`.
- D7 (one database or two): answered, two from the first day.
- D20 (is "the browser never talks to the database" absolute): answered. It is a rule of the app's code; Row Level Security is the lock.
- D25: answered 7 Dec 2026 (from wave 0 research). Two tiers: an in-process Postgres before every commit, the app's own client against the development project before a merge; never `supabase test db`.
- D24: answered 7 Dec 2026 (from wave 0 research). A road that needs only web traffic (the agent's own connection to Supabase, or continuous integration); to be confirmed by a trial against a hosted project.

## From wave 0 research

Findings of 4 December 2026 to design to. `docs/research/wave-0-findings.md` has the whole list; nothing here changes a requirement.

- The starter migration revokes the default grants on each table, or the configuration turns off exposing new tables: a new table is otherwise granted to the signed-out role (`docs/research/supabase-automation.md`).
- Test accounts are made without email through the admin interface; Supabase's test email has tight limits (`docs/research/testing-app-loop.md`, documentation only).

## Needs

- Needs: `add-template-app`, `spike-supabase-automation`.
- Unblocks: `add-template-loop`, `add-app-shell`, `add-setup-supabase`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
