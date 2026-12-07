---
id: secret-never-in-code
title: No secret in the repository
summary: No key in code, a test, a log, a message or a commit; settings files are ignored by Git.
tier: always
impact: critical
source: https://12factor.net/config
check: secrets
fix: Remove the value from the file and read it from a setting by name. If it was ever committed or shown in a message, treat it as leaked: tell the person it must be replaced with a new one, and where. Then run: plumbwell check secrets
added_by: base
---

## Why

Anything committed stays in the history and is copied to every machine and service that reads the repository. Anything printed ends up in logs and transcripts that other people and tools can read. A leaked key cannot be made secret again; it can only be replaced.

## Incorrect

```ts
const supabase = createClient(url, "<the secret key, pasted here>");
console.log("settings", process.env);
```

## Correct

```ts
import "server-only";
import { env } from "@/lib/env";

const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SECRET_KEY);
```

The value itself lives where your environment keeps secrets, and in the hosting service's settings for the running app. Every `.env*` file except the example is ignored by Git. A test that needs a key-shaped value builds one from parts at run time. Never repeat a secret back to the person, and never put one in an address.

## Verify

Run `plumbwell check secrets`. It fails when something that looks like a key is about to be committed, or when a settings file other than the example is tracked.
