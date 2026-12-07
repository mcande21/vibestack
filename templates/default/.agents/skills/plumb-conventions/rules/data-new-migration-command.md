---
id: data-new-migration-command
title: Make a migration file with the command
summary: A migration file is made with the supabase migration new command, never by hand, and never edited after it has been pushed.
tier: directory
scope: supabase
impact: medium
source: https://supabase.com/docs/guides/deployment/database-migrations
checked: 2026-12-04
check: none
added_by: base
---

## Why

Migrations run in the order of the timestamp at the start of each file's name, and the hosted database remembers which ones it has run by that name. A file named by hand can sort into the wrong place, and a pushed file that is edited no longer matches what ran.

## Incorrect

Creating `supabase/migrations/add_notes.sql` by hand, or changing a file that has already been pushed.

## Correct

```sh
supabase migration new add_recipe_notes
```

This writes an empty file under `supabase/migrations` with the timestamp in its name. Write the SQL into it. To change something already pushed, make a new migration.

## Verify

Every file under `supabase/migrations` is named with a timestamp, an underscore and a short name. `supabase migration list --remote` shows the same entries on both sides.
