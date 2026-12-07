---
id: work-small-changes
title: Small changes, merged soon
summary: One change does one thing, on its own branch and in one pull request, merged within a day or two.
tier: always
impact: medium
source: https://trunkbaseddevelopment.com/short-lived-feature-branches/
check: none
added_by: base
---

## Why

A small change is easy to explain to the person, easy to check and easy to undo. A branch that lives for a week drifts from the main branch, and merging it becomes a second piece of work.

## Incorrect

One branch that adds saved recipes, redesigns the home page and renames a table, open for a week.

## Correct

Three changes, each with its own branch and pull request, each merged when its checks are green. If a change grows past a day or two of work, split it and say so.

## Verify

List the open branches. Each should match one open change, and none should be more than a few days old.
