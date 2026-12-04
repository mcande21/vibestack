---
id: data-policy-never-true
title: Never using (true), never user_metadata
summary: A policy never says using (true) for private data, and never reads user_metadata.
tier: directory
scope: supabase
impact: critical
source: https://supabase.com/docs/guides/database/postgres/row-level-security
checked: 2026-12-04
check: access-rules
fix: Rewrite the policy so its condition names who may see or change the row, such as (select auth.uid()) = owner_id. If the condition read user_metadata, keep that fact in a table or in app_metadata, which a person cannot edit. Then run: plumbwell check access-rules
added_by: base
---

## Why

A policy whose condition is `true` lets every signed-in person read or change every row, which is the same as having no lock. `user_metadata` can be edited by the person it describes, so a policy that trusts it lets anyone grant themselves access.

## Incorrect

```sql
create policy "Read" on public.recipes for select
to authenticated
using ( true );

create policy "Admins read all" on public.recipes for select
to authenticated
using ( (select auth.jwt()) -> 'user_metadata' ->> 'role' = 'admin' );
```

## Correct

```sql
create policy "People read their own recipes"
on public.recipes for select
to authenticated
using ( (select auth.uid()) = owner_id );
```

Where a table really is readable by everyone, such as a list of public categories, `using ( true )` on its select policy is right: say so in a comment in the migration and in the change. Keep who has which role in a table of its own.

## Verify

Run `plumbwell check access-rules`, which runs Supabase's security advisors against the hosted project. Search the migrations for `user_metadata`: there should be none.
