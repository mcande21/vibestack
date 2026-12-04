---
id: data-migrations-only
title: The database changes only through migration files
summary: The database changes only through migration files; never by hand in a dashboard.
tier: always
impact: critical
source: https://supabase.com/docs/guides/deployment/database-migrations
checked: 2026-12-04
check: none
added_by: base
---

## Why

The migration files are the record of what the database is. They are how the same change reaches the production database later, and how a change is reviewed before it runs. A change made by hand in the dashboard is in no file, so the two databases drift apart and the next push fails with a history that does not match.

## Incorrect

Adding a column in the Supabase dashboard's table editor, or running `alter table` in its SQL editor.

## Correct

```sh
supabase migration new add_recipe_notes
# write the SQL into the new file under supabase/migrations, then:
supabase db push --remote
```

`--remote` targets the linked project, which is the development database; there is no local database. Before it changes a hosted database the command lists what it will apply and asks for a yes; read the list, and pass `--yes` only when it holds what you expect. Production receives the same files only when the person says to ship.

## Verify

Run `supabase migration list --remote`. Every row has both a local and a remote entry; a row with only one side means the files and the database have drifted.
