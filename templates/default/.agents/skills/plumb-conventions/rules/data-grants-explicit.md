---
id: data-grants-explicit
title: Grant per table, in its migration
summary: Each table is granted in its own migration; nothing goes to the signed-out role unless the table is public on purpose.
tier: directory
scope: supabase
impact: critical
source: https://supabase.com/docs/guides/api/securing-your-api
checked: 2026-12-04
check: none
record: 0007
added_by: base
---

## Why

A grant decides whether a role can reach a table at all; a policy then decides which rows. Whether a new table is granted automatically differs from project to project, so a migration that states its grants behaves the same everywhere. Adding a policy does not take a grant back.

## Incorrect

```sql
create table public.recipes ( ... );
alter table public.recipes enable row level security;
-- No grant: whether the app can reach the table depends on the project's defaults.
```

## Correct

```sql
create table public.recipes ( ... );
alter table public.recipes enable row level security;

revoke all on table public.recipes from anon, authenticated;
grant select, insert, update, delete on table public.recipes to authenticated;
```

Grant only the operations the app uses. Grant `select` to `anon` only for a table that people who are not signed in are meant to read.

## Verify

Every migration that creates a table has a `grant` for it. Search the migrations for `to anon`: each one is a table the change says is public.
