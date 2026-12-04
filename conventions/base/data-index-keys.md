---
id: data-index-keys
title: Index what joins and what policies filter on
summary: Index every foreign key and every column a policy filters on.
tier: directory
scope: supabase
impact: high
source: https://supabase.com/docs/guides/database/postgres/row-level-security
checked: 2026-12-04
check: none
added_by: base
---

## Why

The database does not index a foreign key by itself. A policy's condition runs on every query against the table, so a column it compares, such as `owner_id`, is read constantly; without an index each query walks the whole table.

## Incorrect

```sql
create table public.recipes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id)
);
-- A policy filters on owner_id, and nothing indexes it.
```

## Correct

```sql
create index recipes_owner_id_idx on public.recipes (owner_id);
```

Add the index in the migration that adds the column. A primary key already has one.

## Verify

For each `references` and each column named in a policy, the migrations hold a `create index` on it. Supabase's performance advisors report a foreign key with no index: `supabase db advisors --remote --type performance`.
