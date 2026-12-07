---
id: auth-library-only
title: Sign-in goes through Supabase's library
summary: Sign-in, sign-out and sessions go through Supabase's library; no hand-made sessions, cookies or password storage.
tier: directory
scope: src/lib/supabase
impact: critical
source: https://supabase.com/docs/guides/auth/server-side/creating-a-client
checked: 2026-12-04
check: none
added_by: base
---

## Why

Sessions, cookies, password storage and token refresh are easy to get subtly wrong, and one mistake signs a person in as someone else. Supabase's library does all of it and is kept up to date by people whose job it is.

## Incorrect

```ts
// A session made by hand.
cookieStore.set("session", JSON.stringify({ userId: user.id }));
```

## Correct

The app has two clients, both made with `@supabase/ssr`: one for the browser (`createBrowserClient`), used only for sign-in, and one for the server (`createServerClient`), which reads and writes the session cookies. Both take the project's address and the publishable key. Everything to do with who a person is goes through `supabase.auth` on one of them.

## Verify

Search `src` for `cookies().set`, `jsonwebtoken`, `bcrypt` and `password` outside `src/lib/supabase` and the sign-in forms: nothing builds or stores a session or a password itself.
