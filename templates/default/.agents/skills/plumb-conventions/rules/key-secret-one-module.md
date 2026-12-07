---
id: key-secret-one-module
title: The secret key lives in one server-only module
summary: The secret key is used in one server-only module that never carries a person's cookies.
tier: directory
scope: src/lib/supabase
impact: critical
source: https://supabase.com/docs/guides/database/postgres/row-level-security
checked: 2026-12-04
check: imports
fix: Remove the import of the secret-key client from this file. Use the server client, which acts as the signed-in person, so Row Level Security applies. Only a server-only file that handles a table no person reads directly may import the secret-key client. Then run: plumbwell check imports
record: 0007
added_by: base
---

## Why

The secret key goes round Row Level Security, so code that uses it has no lock underneath and every mistake is a leak. Keeping it in one module makes each use easy to find and review. That client must never be given a person's cookies: it acts for the app itself, not for anyone.

## Incorrect

```ts
// src/server/queries/recipes.ts
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SECRET_KEY);
```

## Correct

```ts
// src/lib/supabase/admin.ts: the only file that reads the secret key
import "server-only";
import { createClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";

export function createAdminClient() {
  return createClient(env.SUPABASE_URL, env.SUPABASE_SECRET_KEY);
}
```

Use it only for tables no person reads directly, such as a record of webhook events. Everything a person asks for goes through the server client, as that person.

## Verify

Run `plumbwell check imports`. Search `src` for `SUPABASE_SECRET_KEY`: it appears in `src/lib/env.ts` and the one admin module, and nowhere else.
