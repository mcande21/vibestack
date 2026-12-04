---
id: auth-claims-not-session
title: Trust getClaims or getUser, never getSession
summary: Server code decides who is asking with getClaims() or getUser(), never with getSession().
tier: directory
scope: src/lib/supabase
impact: critical
source: https://supabase.com/docs/guides/auth/server-side/creating-a-client
checked: 2026-12-04
check: none
added_by: base
---

## Why

On the server the session is read from a cookie the browser sent, and `getSession()` does not verify it, so the person it names cannot be trusted. `getClaims()` verifies the token before it answers; `getUser()` asks Supabase's sign-in server for the person's current record.

## Incorrect

```ts
const { data: { session } } = await supabase.auth.getSession();
if (session?.user.id === recipe.owner_id) { /* ... */ }
```

## Correct

```ts
const { data, error } = await supabase.auth.getClaims();
if (error || !data?.claims) return null;
const personId = data.claims.sub;
```

Use `getUser()` where a person who has just signed out or been removed must be noticed at once, at the cost of a network call. Keep this in one helper in `src/lib/supabase` that the rest of the server code calls.

## Verify

Search the server code for `getSession(`: it is used only where the raw token is needed to pass on, never to decide who someone is.
