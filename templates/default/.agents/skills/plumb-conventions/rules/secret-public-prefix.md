---
id: secret-public-prefix
title: Only public values start NEXT_PUBLIC_
summary: Only truly public values start NEXT_PUBLIC_; the secret key never does.
tier: always
impact: critical
source: https://nextjs.org/docs/app/guides/environment-variables
checked: 2026-12-04
check: secrets
fix: Rename the setting without the NEXT_PUBLIC_ prefix, here and in the hosting service's settings, and read it only in server-only code. Because the value has been in browser code, tell the person it must be replaced with a new one. Then run: plumbwell check secrets
added_by: base
---

## Why

Next.js writes the value of every setting whose name starts `NEXT_PUBLIC_` into the code it sends to the browser, at build time. Anyone can read it there. Settings without the prefix stay on the server.

## Incorrect

```text
NEXT_PUBLIC_SUPABASE_SECRET_KEY=<your secret key>
```

## Correct

```text
NEXT_PUBLIC_SUPABASE_URL=<your project address>
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<your publishable key>
SUPABASE_SECRET_KEY=<your secret key>
```

The project's address and its publishable key are public on purpose. Write each name out in full, as `process.env.NEXT_PUBLIC_SUPABASE_URL`: a name looked up through a variable is not written into the browser's code.

## Verify

Run `plumbwell check secrets`. It fails when a secret sits under a name that starts `NEXT_PUBLIC_`. A secret's name ends `_KEY`, `_SECRET`, `_TOKEN` or `_PASSWORD`; the publishable key is the one public exception.
