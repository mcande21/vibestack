---
id: env-three-places
title: Three places the app runs, two databases
summary: Local and preview use the development database and production uses its own; settings are pulled from the hosting service, never copied by hand.
tier: directory
scope: docs
impact: high
source: https://vercel.com/docs/deployments/environments
checked: 2026-12-04
check: none
added_by: base
---

## Why

Nothing done while building may touch real people's data. That holds only if every place the app runs is tied to the right database, and settings copied by hand are how a preview ends up pointed at production.

## Incorrect

Pasting the production database's keys into a local settings file to "check something quickly".

## Correct

| Where the app runs | Database |
|---|---|
| The machine or cloud environment the agent works in | Development |
| A preview of a pull request | Development |
| The staging address (the main branch) | Development |
| Production | Production |

Local settings are pulled with `vercel env pull`, which writes the project's development settings to `.env.local`. A migration reaches development first and production only when the person says to ship. Development keys never go to production, and production keys never go anywhere else.

## Verify

Run `plumbwell doctor`. It reports a setting that is missing, or a key that is in the wrong place.
