# 0007. The app's server reaches the database as the signed-in person

Date: 2026-12-04
Status: accepted
Decided by: owner

## Context

A generated app is written by an agent for a person who cannot review its access checks. Research (`docs/research/supabase.md`, `docs/research/nextjs-and-vercel.md`) showed that how the server connects decides what Row Level Security means. With the person's session, the policies are enforced on every query. With the secret key or a database password, they are bypassed, and the app's code is the only lock.

## Decision

The app's server queries with the publishable key and the signed-in person's session cookie, through `supabase-js` and generated types. Row Level Security is the real lock; the app's own checks are the second. "The browser never talks to the database" is a rule of the app's code, held by a boundary check. The secret key is used in one server-only module that never carries a person's cookies. There is no ORM, no tRPC and no `DATABASE_URL`.

Two exceptions to "everything through the app's server": a webhook or callback arrives at a Route Handler, and a large file goes from the browser straight to storage with an address the server issues.

## Alternatives

- **The secret key only.** The browser is locked out of the database, but one forgotten check in the app's code leaks data, and the policies do nothing.
- **An ORM over a direct connection.** The same weakness, plus a database password to keep.

## What follows

- Every table has Row Level Security on and is granted to the signed-in role one by one; nothing goes to the signed-out role unless the table is public on purpose.
- A signed-in person's browser could call the database directly and would get what the policies allow. The policies are therefore written as if it will.
- A stricter lock, where the database refuses anything the server did not send, can be a library entry later.

## Revisit when

An app needs queries that policies make too slow or too awkward, or Supabase changes how its keys and sessions work.
