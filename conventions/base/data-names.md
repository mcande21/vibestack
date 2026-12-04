---
id: data-names
title: Names in the database
summary: Database names are snake_case: plural tables, singular columns, and <singular>_id for a column that points at another table.
tier: directory
scope: supabase
impact: medium
source: https://supabase.com/docs/guides/getting-started/ai-prompts/code-format-sql
checked: 2026-12-04
check: none
added_by: base
---

## Why

A name with capital letters must be quoted in every query for ever. One pattern for tables and columns lets an agent guess a name correctly and lets the generated types read naturally in the app's code.

## Incorrect

```sql
create table public."Recipe" (
  "ID" uuid primary key,
  "authorID" uuid
);
```

## Correct

```sql
create table public.recipes (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.authors (id)
);
```

Lower case, words joined by underscores, no prefixes such as `tbl_`, and never a reserved word. Write the schema in front of every table name.

## Verify

Read the names in each new migration. None needs double quotes.
