---
id: data-policy-names-role
title: Every policy names its role
summary: Every policy names its role with a to clause.
tier: directory
scope: supabase
impact: critical
source: https://supabase.com/docs/guides/database/postgres/row-level-security
checked: 2026-12-04
check: none
added_by: base
---

## Why

A policy with no `to` clause applies to every role, including people who are not signed in. Naming the role says who the policy is for, and lets the database skip it for everyone else.

## Incorrect

```sql
create policy "People read their own recipes"
on public.recipes for select
using ( (select auth.uid()) = owner_id );
```

## Correct

```sql
create policy "People read their own recipes"
on public.recipes for select
to authenticated
using ( (select auth.uid()) = owner_id );
```

`authenticated` is the signed-in role. Use `anon`, the signed-out role, only for a table that is public on purpose, and say so in the change.

## Verify

Search the migrations for `create policy`. Every one has a `to` line.
