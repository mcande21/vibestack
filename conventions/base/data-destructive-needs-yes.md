---
id: data-destructive-needs-yes
title: SQL that deletes needs a yes
summary: SQL that deletes data, a column or a table is shown to the person and needs their yes, each time.
tier: always
impact: critical
source: Product specification, section 11.1
check: none
added_by: base
---

## Why

Deleted data does not come back, and on a free plan there may be no backup to restore. The person owns the data and cannot read SQL, so they must be told in plain words what will be lost before it happens. An earlier yes does not cover a later statement.

## Incorrect

A migration containing `drop table`, `drop column`, `truncate` or a `delete` with no narrow `where`, pushed because the plan implied it.

## Correct

Stop before running it and say: "This will permanently delete the `notes` column and what 212 recipes have in it. Nothing else changes. Shall I go ahead?" Run it only after a clear yes to that question. Do not look for another way to run a statement that was refused.

## Verify

Search the migrations in a change for `drop`, `truncate` and `delete from`. For each one, the change records what the person was shown and that they said yes.
