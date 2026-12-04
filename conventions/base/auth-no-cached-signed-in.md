---
id: auth-no-cached-signed-in
title: A signed-in page is never cached
summary: A page that reads the session is rendered for each request and is never put in a shared cache.
tier: directory
scope: src/app
impact: critical
source: https://supabase.com/docs/guides/auth/server-side/advanced-guide
checked: 2026-12-04
check: none
added_by: base
---

## Why

When a session is refreshed, the new token is sent back in the response as a cookie. If that response is cached and served to someone else, their browser stores the token and they are signed in as the wrong person. A cached page can also show one person's data to another.

## Incorrect

```ts
// src/app/(signed-in)/dashboard/page.tsx
export const revalidate = 3600; // the page, and whatever cookie came with it, is reused for an hour
```

## Correct

A signed-in page reads the session and its data when the request arrives. It sets no revalidation time, is not generated ahead of time, and keeps a person's data out of any cache that is shared between people. Only what is the same for everyone, such as a public page, may be cached. Read the installed Next.js guide on caching before caching anything near a signed-in route.

## Verify

Search the signed-in routes under `src/app` for `revalidate`, `generateStaticParams` and `use cache`: each use is for content that is the same for everyone. Sign in as two people in two browsers and confirm each sees only their own data.
