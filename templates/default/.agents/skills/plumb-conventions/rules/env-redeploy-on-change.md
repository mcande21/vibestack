---
id: env-redeploy-on-change
title: A changed setting needs a new deploy
summary: A changed setting takes effect only in a new deploy.
tier: directory
scope: docs
impact: medium
source: https://vercel.com/docs/environment-variables
checked: 2026-12-04
check: none
added_by: base
---

## Why

A running deployment keeps the settings it was built with. Changing a value in the hosting service changes nothing until the app is deployed again, and a value whose name starts `NEXT_PUBLIC_` is fixed into the browser's code when the app is built.

## Incorrect

Changing a key in the hosting service's settings, then telling the person it is fixed.

## Correct

Change the setting for each environment that needs it, deploy again, and then confirm the new value is in use. Tell the person the change is live only after the new deploy has finished.

## Verify

After a setting changes, there is a deploy newer than the change, and the behaviour that depended on the setting has been tried on it.
