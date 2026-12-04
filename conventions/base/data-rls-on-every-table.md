---
id: data-rls-on-every-table
title: Row Level Security on every table
summary: Every table has Row Level Security on, switched on in the migration that creates it.
tier: always
impact: critical
source: https://supabase.com/docs/guides/database/postgres/row-level-security
checked: 2026-12-04
check: access-rules
fix: In the migration that creates the table, add "alter table public.<table> enable row level security;", a grant to the signed-in role for the operations it needs, and one policy per operation. Then run: plumbwell check access-rules
record: 0007
added_by: base
---

## Why

The app's server reaches the database as the signed-in person, so Row Level Security is the real lock on every row: it holds even when the app's code forgets a check. A table without it can be read and changed by anyone who has the project's address and its publishable key, and both of those are in every browser.

## Incorrect

```sql
create table public.recipes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id),
  title text not null
);
```

## Correct

```sql
create table public.recipes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id),
  title text not null
);
comment on table public.recipes is 'Recipes a person has saved.';

alter table public.recipes enable row level security;

grant select, insert on table public.recipes to authenticated;

create policy "People read their own recipes"
on public.recipes for select
to authenticated
using ( (select auth.uid()) = owner_id );

create policy "People add their own recipes"
on public.recipes for insert
to authenticated
with check ( (select auth.uid()) = owner_id );
```

The table, its lock, its grants and its policies arrive in one file. Never switch Row Level Security off to make something work.

## Verify

Run `plumbwell check access-rules`. It reads the migration files for a table with no `enable row level security`, and runs Supabase's database advisors against the hosted project.
