---
id: data-policy-per-operation
title: One policy per operation
summary: One policy per operation; an update policy has both using and with check.
tier: directory
scope: supabase
impact: critical
source: https://supabase.com/docs/guides/database/postgres/row-level-security
checked: 2026-12-04
check: none
added_by: base
---

## Why

A `for all` policy hides which operation each rule was meant to cover. On an update, `using` decides which rows may be changed and `with check` decides what they may become: without `with check`, a person can change a row's owner and hand it to someone else.

## Incorrect

```sql
create policy "Owners manage recipes"
on public.recipes for all
to authenticated
using ( (select auth.uid()) = owner_id );
```

## Correct

```sql
create policy "People change their own recipes"
on public.recipes for update
to authenticated
using ( (select auth.uid()) = owner_id )
with check ( (select auth.uid()) = owner_id );

create policy "People delete their own recipes"
on public.recipes for delete
to authenticated
using ( (select auth.uid()) = owner_id );
```

A select or delete policy has `using`; an insert policy has `with check`; an update policy has both. Write a policy only for the operations the app needs.

## Verify

Search the migrations for `for all`: there should be none. Every `for update` policy has both clauses.
