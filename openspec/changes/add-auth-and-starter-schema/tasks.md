# Tasks

## 0. Rulings of 7 December 2026

The owner ruled on the first wave of research (`docs/build/decisions.md`). Build each of these with the group it belongs to.

- [ ] 0.1 Write the starter table's access-rule tests for both tiers: an in-process Postgres, and the app's own client against the development project (D25).
- [ ] 0.2 Grant the table to the signed-in role only: a new table is granted to the signed-out role by default, so the migration takes that away (`docs/research/supabase-automation.md`).

## 1. Before building

- [ ] 1.1 Read `docs/research/supabase-automation.md` (the findings of `spike-supabase-automation`) and `docs/research/supabase.md`, and correct this change where they differ.
- [ ] 1.2 Write `design.md`: the paths and names other changes rely on, how the migration and generated types are run with the remote flag and no Docker, how the access-rule tests run in their two tiers (D25), and the tests deferred.
- [ ] 1.3 Read the current Supabase documentation for sign-in with Next.js on the server; list it in the product specification's section 15 with the date.

## 2. The clients

- [ ] 2.1 `src/lib/supabase`: the browser client (sign in and out only), the server client with the person's cookie, and the admin client in one server-only module.
- [ ] 2.2 Say in `src/lib/env.ts` which settings these need, and keep "not configured" a plain sentence.

## 3. The table

- [ ] 3.1 Write the starter migration: `profiles`, UUID key, role, Row Level Security, policies, grants to the signed-in role only, and the rule that the first account is the admin.
- [ ] 3.2 Write the access-rule pattern for an admin as it will be copied by later tables.
- [ ] 3.3 Apply it to a development project with the remote flag, and generate `src/types/database.ts`.
- [ ] 3.4 Try the rules as a stranger, a member and an admin, the way the spike found; record what was tried in the design.

## 4. The pages

- [ ] 4.1 Sign-up, sign-in and sign-out, with the session checked on the server.
- [ ] 4.2 The protected home, and the redirect for a signed-out person.
- [ ] 4.3 One query and one action on `profiles`, the action's input checked by a schema.
- [ ] 4.4 Unit tests for the pure logic: the input schema, the sentence for each sign-in fault, the decision "signed in or not" from a verified session value.

## 5. Finish

- [ ] 5.1 Run the template check with no settings present: the copy still builds and the landing page still shows.
- [ ] 5.2 Update each directory guide the proposal names, and run `pnpm guides:check`.
- [ ] 5.3 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
