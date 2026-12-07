---
id: data-views-and-functions
title: Views and functions do not go round the lock
summary: Views use security_invoker; security definer functions stay out of exposed schemas and set an empty search_path.
tier: directory
scope: supabase
impact: critical
source: https://supabase.com/docs/guides/database/postgres/row-level-security
checked: 2026-12-04
check: access-rules
fix: For a view, add "with (security_invoker = true)". For a security definer function, move it to a schema the API does not expose, add "set search_path = ''" and write every name inside it with its schema. Then run: plumbwell check access-rules
added_by: base
---

## Why

By default a view runs with the rights of whoever created it, so it returns rows that Row Level Security would have hidden. A `security definer` function also runs with its creator's rights; left in a schema the API exposes, anyone can call it.

## Incorrect

```sql
create view public.recipe_titles as
  select id, title from public.recipes;
```

## Correct

```sql
create view public.recipe_titles
with (security_invoker = true) as
  select id, title from public.recipes;

create function private.is_member(wanted_team_id uuid)
returns boolean
language sql
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.team_members
    where team_id = wanted_team_id and user_id = (select auth.uid())
  );
$$;
```

Prefer a plain function. Use `security definer` only when a policy needs to look something up that the person may not read directly.

## Verify

Run `plumbwell check access-rules`. Search the migrations for `create view` and `security definer` and compare each with the examples above.
