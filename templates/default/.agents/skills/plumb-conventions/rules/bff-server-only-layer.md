---
id: bff-server-only-layer
title: One server-only layer for data and secrets
summary: Database code and secrets live in one server-only layer; every file in it starts with import 'server-only'.
tier: always
impact: critical
source: https://nextjs.org/docs/app/guides/data-security
checked: 2026-12-04
check: none
added_by: base
---

## Why

Next.js recommends that a new project keep all data access in one layer that runs only on the server. A file that starts with `import 'server-only'` breaks the build if browser code ever imports it, so a mistake is caught before it ships and not after a key or a query has reached someone's browser.

## Incorrect

```ts
// src/features/recipes/data.ts
import { createClient } from "@/lib/supabase/server";

export async function listRecipes() { /* ... */ }
```

Nothing stops a browser component from importing this file.

## Correct

```ts
// src/server/queries/recipes.ts
import "server-only";
import { createClient } from "@/lib/supabase/server";

export async function listRecipes() { /* ... */ }
```

The layer is `src/server`, the server clients in `src/lib/supabase`, and `src/lib/env.ts` where secrets are read. Database packages are imported, and secrets are read, nowhere else.

## Verify

Search `src/server` and the server files of `src/lib/supabase` for files without `import "server-only"` as their first import: there should be none. Run the build; it fails if browser code imports one of them.
