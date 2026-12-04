---
id: data-advisors-clean
title: The security advisors pass
summary: Supabase's security advisors pass against the hosted project before a migration is committed.
tier: directory
scope: supabase
impact: critical
source: https://supabase.com/docs/guides/database/database-advisors
checked: 2026-12-04
check: access-rules
fix: Read each finding, fix it in a new migration (never by hand in the dashboard), push it, and run the check again. If a finding is intended, such as a table with no policy because only the server's secret-key module reads it, say so in the change. Then run: plumbwell check access-rules
added_by: base
---

## Why

The advisors are Supabase's own checks of a real database: a table with no lock, a policy that lets everyone in, a view that goes round the policies. They see the database as it is, which the migration files alone cannot show.

## Incorrect

Pushing a migration and committing it without looking at what the advisors say about the result.

## Correct

```sh
supabase db push --remote
supabase db advisors --remote --type security --fail-on warn
```

`--remote` targets the linked project; there is no local database. The second command exits with a failure when it finds anything at warning level or above.

## Verify

Run `plumbwell check access-rules`. It runs the same advisors and fails on a finding.
