---
id: auth-one-proxy
title: One proxy, and never the only defence
summary: One proxy.ts refreshes the session and only redirects; it is never the only defence.
tier: directory
scope: src
impact: high
source: https://nextjs.org/docs/app/guides/authentication
checked: 2026-12-04
check: none
added_by: base
---

## Why

Server Components cannot write cookies, so the proxy is where an expiring session is refreshed. Next.js allows one proxy file, and it runs before a route; a small change to its matcher can silently stop it covering a route. So it may send a signed-out person to the sign-in page, and the real check stays at the data.

## Incorrect

A `middleware.ts` file (the old name), a second proxy file, or a proxy that is the only place a signed-in area is protected.

## Correct

One `src/proxy.ts`, beside `src/app`. It makes the server client, calls `getClaims()` so that an expiring session is refreshed, redirects a signed-out person away from signed-in routes, and passes the request on with the refreshed cookies. Every function that reads or writes data still checks who is asking (`bff-check-at-the-data`).

## Verify

There is exactly one `proxy.ts` under `src` and no `middleware.ts`. Remove a route from the proxy's matcher in your head: its data must still refuse a signed-out request.
