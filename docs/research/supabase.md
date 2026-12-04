# What Supabase recommends, as candidate conventions

Read from Supabase's documentation and its agent skills on 4 December 2026 (command-line tool 3.5.0). D = `https://supabase.com/docs/guides`. Lint numbers are Supabase's database advisors, run with `supabase db advisors` (not `supabase db lint`, which checks function bodies only). The advisors command was not run against a database; only its help was read.

## Candidate conventions

| # | Rule | Why | Source | Checkable |
|---|---|---|---|---|
| | **Access rules** | | | |
| 1 | Row Level Security on every table in an exposed schema | Without it any client with a grant reads and writes everything | D/security/production-checklist | Advisor 0013 |
| 2 | Every such table has a policy, or is recorded as server-only on purpose | RLS with no policy returns nothing | D/observability/advisors | Advisor 0008 |
| 3 | Every policy names its role (`to authenticated`) | With no role a policy applies to everyone, signed-out included | D/database/postgres/row-level-security | SQL on `pg_policies` |
| 4 | Write `(select auth.uid())`, never the bare call | Evaluated once per statement, not per row | same | Advisor 0003 |
| 5 | Index every column a policy filters on | Otherwise a full scan | same | Partly |
| 6 | One policy per operation; an update policy has both `using` and `with check` | Without `with check` a user can hand a row to someone else | same | SQL on `pg_policies` |
| 7 | Never `using (true)` | It defeats RLS | D/observability/advisors | Advisor 0024 |
| 8 | Never `user_metadata` in a policy | Users can edit their own | RLS guide | Advisor 0015 |
| 9 | Views are created with `security_invoker = true` | A view bypasses RLS by default | RLS guide | Advisor 0010 |
| 10 | `security definer` functions stay out of exposed schemas and set an empty `search_path` | They run with their creator's rights | RLS guide | Advisors 0011, 0028, 0029 |
| 11 | A policy test file per table | "Until the suite passes, you don't know whether the policies do what you intended" | RLS guide | File exists; `supabase test db` |
| | **Schema and naming** | | | |
| 12 | Lower-case snake_case; plural tables, singular columns, `<singular>_id` for a foreign key | Mixed case needs quoting for ever | Supabase's SQL style guide | SQL on the catalogue |
| 13 | Every table has a primary key | | Advisor list | Advisor 0004 |
| 14 | Every table has a comment | Style guide | same | SQL |
| 15 | `timestamptz`, `text`, `numeric`; not `timestamp`, `varchar(n)`, or a float for money | Time-zone and precision bugs | Supabase's Postgres skill | SQL |
| 16 | Index every foreign key | | Advisor list | Advisor 0001 |
| | **Migrations** | | | |
| 17 | Never change the hosted database by hand | It breaks the migration history | D/deployment/database-migrations | `supabase migration list` drift |
| 18 | Create a migration file with `supabase migration new` | The timestamp format matters | Supabase's skill | File name pattern |
| 19 | RLS, grants and policies go in the same migration as the table | | RLS guide; D/api/securing-your-api | Parse the migration |
| 20 | Run the advisors before committing a migration | | Supabase's skill | `supabase db advisors --type security --fail-on warn` |
| | **Sign-in** | | | |
| 21 | Server code authorises with `getClaims()`; never trusts `getSession()` | The cookie can be forged | D/auth/server-side/creating-a-client | Search server files |
| 22 | `getUser()` where a revoked session must be noticed | `getClaims` accepts an unexpired token after sign-out | D/auth/server-side/advanced-guide | No |
| 23 | A root `proxy.ts` refreshes the session | Otherwise sessions never refresh | creating-a-client | File exists |
| 24 | Signed-in routes are never cached | A cached cookie signs a person in as someone else | advanced-guide | Partly |
| 25 | Before launch: email confirmation on, short code expiry, your own mail server | The built-in mail sends two an hour, to organisation members only | D/security/production-checklist; D/auth/auth-smtp | Management API |
| 26 | The site address is the production address; previews and `localhost` are allow-listed | | D/auth/redirect-urls | Partly |
| | **Keys** | | | |
| 27 | Publishable and secret keys; never a key starting `eyJ` | The old keys are deprecated in early 2027 | D/getting-started/api-keys | Search |
| 28 | The secret key's setting never starts `NEXT_PUBLIC_` | It would ship to the browser | same | Search |
| | **What the Data API exposes** | | | |
| 29 | New tables get no automatic grants; grant per table, in the migration | New `public` tables otherwise get full grants to signed-out and signed-in roles | D/api/securing-your-api | The `pg_default_acl` query on that page |
| 30 | Revoke table rights from roles that never need them | "Adding policies doesn't take those grants back" | RLS guide | `information_schema.role_table_grants` |
| | **Environments and operations** | | | |
| 31 | Previews do not use the production database | Otherwise a preview reads and writes real data | D/integrations/vercel-preview-branches | Partly |
| 32 | On the free plan, schedule a database dump to somewhere else | The free plan has no downloadable backups | D/platform/backups | A scheduled job exists |
| 33 | Turn on SSL enforcement; two owners and MFA on the organisation | Production checklist | D/security/production-checklist | Management API |

## What complicates our decided rules

1. **How the server reaches the database decides what RLS means.** There are three ways, and they are not equivalent:
   - *With the signed-in person's session* (publishable key plus their cookie): RLS is the real control. But the tables must be granted to the `authenticated` role, so a signed-in person could call the Data API from their own browser and get exactly what the policies allow. "The browser never queries" is then a convention of the app's code, not something the database enforces.
   - *With the secret key and no session*: the browser is fully locked out once grants are revoked, but RLS is bypassed, so every permission check is the app's own code and there is no second lock.
   - *With a direct Postgres connection*: the same as the secret key unless the app sets the request's claims itself.
2. **A secret key does not always bypass RLS**: only when the request carries no user token. The one server-only module that uses it must never mix in cookies.
3. **Turning the Data API off is not an option** while the server uses `supabase-js`.
4. **"A policy on every table" does not fit a server-only table**, whose natural state is RLS on with no policy. The advisor flags that at the lowest level.
5. **Supabase's own sources disagree on which call the proxy makes** (`getClaims` in the documentation, `getUser` in its published prompt).
6. **Its style guide and its skill disagree on primary keys** (an identity number, or a UUID for an exposed id).
7. **Default grants are changing on the platform** and differ by a project's age, so grants must be explicit either way.
8. **Some protections need a paid plan**: leaked-password protection, automatic daily backups, branching (billed by use, outside the spend cap).

## How Supabase's skill lays out its rules

One file per rule under `references/`, named with a section prefix. Front matter: `title`, `impact` (six levels), `impactDescription`, `tags`. Body: a sentence or two of why, an incorrect example, a correct one, a reference link. A sections file orders eight sections. The skill's own file is a priority table that points to the rule files, read on demand; nothing is compiled.

## Not verified

- Whether sign-in keeps working with the Data API switched off.
- Whether a free-plan project can use branching at all.
- The Management API field names for the site address and the redirect allow-list.
- Any advisor for leaked-password protection, MFA or code expiry.
