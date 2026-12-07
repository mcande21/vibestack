---
id: data-policy-select-uid
title: Wrap auth.uid() in a select
summary: A policy calls (select auth.uid()), never the bare auth.uid().
tier: directory
scope: supabase
impact: medium
source: https://supabase.com/docs/guides/database/postgres/row-level-security
checked: 2026-12-04
check: none
added_by: base
---

## Why

Written bare, the function runs again for every row the query looks at. Wrapped in a `select`, the database works it out once for the whole statement, which is the difference between a slow table and a fast one as it grows.

## Incorrect

```sql
using ( auth.uid() = owner_id );
```

## Correct

```sql
using ( (select auth.uid()) = owner_id );
```

The same holds for any other function a policy calls.

## Verify

Search the migrations for `auth.uid()`. Every use sits inside `(select ...)`. Supabase's performance advisors report a policy that does not: `supabase db advisors --remote --type performance`.
