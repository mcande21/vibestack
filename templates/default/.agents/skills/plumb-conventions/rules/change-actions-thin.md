---
id: change-actions-thin
title: Writes are thin files that hand the work on
summary: Writes are thin 'use server' files that validate, check who is asking and hand the work to the data layer; they are for changes, not reads.
tier: directory
scope: src/server
impact: high
source: https://nextjs.org/docs/app/guides/server-actions
checked: 2026-12-04
check: none
added_by: base
---

## Why

Every function exported from a `'use server'` file can be called from the browser, whether or not a screen uses it, so such a file should hold only what is meant to be called. Next.js runs a browser's actions one at a time, so using them to fetch data makes screens slow.

## Incorrect

```ts
"use server";

export async function getRecipes() { /* a read, as an action */ }
export async function helper() { /* exported by accident, now callable from the browser */ }
```

## Correct

```ts
// src/server/actions/recipes.ts
"use server";

export async function createRecipe(prevState: unknown, formData: FormData) {
  // 1. validate the input   (change-validate-input)
  // 2. find who is asking   (bff-check-at-the-data)
  // 3. make the change with the server client
  // 4. return { ok: true } or { ok: false, message }
}
```

Reads live in `src/server/queries` and are called from Server Components. A file under `src/server/actions` exports only writes.

## Verify

Every file under `src/server/actions` starts with `"use server"` and exports only functions that change something. No file outside it has that line.
