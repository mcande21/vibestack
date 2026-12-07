---
id: data-types
title: Types, keys and comments
summary: Use timestamptz, text and numeric; every table has a UUID primary key and a comment.
tier: directory
scope: supabase
impact: high
source: https://github.com/supabase/agent-skills
checked: 2026-12-04
check: none
added_by: base
---

## Why

A `timestamp` without a time zone goes wrong as soon as two people are in different places, a length on `varchar` is a limit nobody chose, and a float loses pennies. Ids appear in addresses, and a number invites guessing the next one, so every primary key is a UUID. A comment tells the next session what the table is for.

## Incorrect

```sql
create table public.orders (
  id serial primary key,
  note varchar(255),
  total float,
  created_at timestamp
);
```

## Correct

```sql
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  note text,
  total numeric(10, 2) not null,
  created_at timestamptz not null default now()
);
comment on table public.orders is 'One row per order a person has placed.';
```

Use `boolean` for yes or no, and `text` with a check constraint for a short fixed list.

## Verify

Search the migrations for `timestamp ` without `tz`, `varchar`, `float`, `real` and `serial`: there should be none. Every `create table` has a primary key and is followed by a `comment on table`.
