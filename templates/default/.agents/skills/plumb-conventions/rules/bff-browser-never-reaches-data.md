---
id: bff-browser-never-reaches-data
title: The browser asks the app's own server
summary: The browser asks the app's own server; it never talks to the database or to an outside service.
tier: always
impact: critical
source: https://nextjs.org/docs/app/guides/data-security
checked: 2026-12-04
check: boundary
fix: Remove the database call from the browser file. Put the read in src/server/queries or the write in src/server/actions, and have the component receive the result as props or call the action. Browser code may import only the sign-in client.
record: 0007
added_by: base
---

## Why

Code that runs in the browser can be read and changed by whoever is using it, so every rule written there can be skipped. When all data passes through the app's server there is one place that checks who is asking and validates what they send. Row Level Security is the lock underneath, and this rule is the one above it.

## Incorrect

```tsx
"use client";
import { createClient } from "@/lib/supabase/client";

export function RecipeList() {
  const supabase = createClient();
  // The browser queries the database itself.
  supabase.from("recipes").select("*");
}
```

## Correct

```tsx
// src/app/recipes/page.tsx: runs on the server
import { listRecipes } from "@/server/queries/recipes";

export default async function Page() {
  const recipes = await listRecipes();
  return <RecipeList recipes={recipes} />;
}
```

There are two exceptions, and no others. A webhook or a callback from an outside service arrives at a Route Handler. A large file goes from the browser straight to storage, to a short-lived upload address that the server issues after checking who is asking.

## Verify

Run `plumbwell check boundary`. It fails when a file that runs in the browser imports a database client other than the sign-in client, or names a database address.
