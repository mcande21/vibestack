---
id: key-new-style
title: Publishable and secret keys only
summary: The app uses Supabase's publishable and secret keys; never a legacy key starting eyJ.
tier: directory
scope: src/lib
impact: high
source: https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys
checked: 2026-12-04
check: none
added_by: base
---

## Why

Supabase is retiring its older `anon` and `service_role` keys, the long ones that start `eyJ`, in favour of a publishable key and a secret key. A secret key can be replaced on its own, and it is refused when used from a browser.

## Incorrect

Settings named `NEXT_PUBLIC_SUPABASE_ANON_KEY` or `SUPABASE_SERVICE_ROLE_KEY`, holding keys that start `eyJ`.

## Correct

```text
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<starts sb_publishable_>
SUPABASE_SECRET_KEY=<starts sb_secret_>
```

`src/lib/env.ts` checks each value's beginning when the app starts and says plainly which setting is wrong.

## Verify

Search the code and the example settings file for `ANON_KEY`, `SERVICE_ROLE` and `eyJ`: there should be none.
