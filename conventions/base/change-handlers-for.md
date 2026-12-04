---
id: change-handlers-for
title: What a Route Handler is for
summary: A Route Handler is for a webhook, a callback, a large upload or a file that needs a check; the app's own server code never calls one.
tier: directory
scope: src/app
impact: medium
source: https://nextjs.org/docs/app/guides/backend-for-frontend
checked: 2026-12-04
check: none
added_by: base
---

## Why

A Route Handler is a public address. The app's own screens do not need one: a Server Component reads from the data layer directly, and fetching from the app's own handler adds a round trip and fails when the page is built ahead of time. A handler's checks run only when it runs, so a cached answer is served without them.

## Incorrect

```tsx
// A page fetching from the app's own handler.
const res = await fetch("https://my-app.example/api/recipes");
```

## Correct

```tsx
import { listRecipes } from "@/server/queries/recipes";

const recipes = await listRecipes();
```

Add a `route.ts` only for: a webhook from an outside service, a sign-in callback, an upload too large for an action (the limit is 1 MB unless changed), or a file that must check who is asking before it is sent. A handler verifies who or what is calling it before anything else, and caches only what is safe for anyone with the address.

## Verify

List the `route.ts` files under `src/app`. Each is one of the four kinds above, and each begins by checking the caller. Search `src` for `fetch(` with the app's own address: there should be none.
