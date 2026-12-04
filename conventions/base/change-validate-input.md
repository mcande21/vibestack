---
id: change-validate-input
title: Validate every write on the server
summary: Every write validates its input with a schema on the server.
tier: always
impact: critical
source: https://nextjs.org/docs/app/guides/forms
checked: 2026-12-04
check: none
added_by: base
---

## Why

Form fields, addresses and headers come from the browser and can hold anything, whatever the form on the screen allows. A schema on the server is the one check that cannot be skipped, and it gives the person a clear message for each field that is wrong.

## Incorrect

```ts
"use server";

export async function createRecipe(formData: FormData) {
  const title = formData.get("title") as string; // trusted as it came
  // ...
}
```

## Correct

```ts
"use server";
import { z } from "zod";

const schema = z.object({ title: z.string().trim().min(1).max(120) });

export async function createRecipe(prevState: unknown, formData: FormData) {
  const parsed = schema.safeParse({ title: formData.get("title") });
  if (!parsed.success) return { ok: false, message: "Give the recipe a title." };
  // use parsed.data from here on
}
```

A check in the browser may be added for a quicker message; it never replaces this one.

## Verify

Open each file a change adds under `src/server/actions`. Every exported function parses its input with a schema before it does anything else, and uses only the parsed value after that.
