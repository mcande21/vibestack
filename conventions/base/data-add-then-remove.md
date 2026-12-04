---
id: data-add-then-remove
title: Add first, remove later
summary: Add first, remove later: never rename or drop a column or table in the release that stops using it.
tier: always
impact: high
source: https://martinfowler.com/bliki/ParallelChange.html
check: none
added_by: base
---

## Why

The database and the app's code do not change at the same instant, and a release can be undone while a dropped column cannot. If a column disappears in the same release that stops using it, the version still running breaks, and going back to the old version breaks too.

## Incorrect

```sql
-- One migration, shipped with the code that uses the new name.
alter table public.recipes rename column name to title;
```

## Correct

Three changes, each released on its own:

1. Add `title`, copy `name` into it, and have the code write both.
2. Have the code read and write only `title`.
3. After that has been live for a while, drop `name`, with the person's yes (`data-destructive-needs-yes`).

## Verify

Read each migration in a change. If it renames or drops something, search the code that is live today for that name: it must not be in use.
