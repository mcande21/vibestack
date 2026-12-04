---
id: bff-least-data
title: Send the browser only what it shows
summary: Send the browser only the fields it shows; never a raw row.
tier: always
impact: high
source: https://nextjs.org/docs/app/guides/data-security
checked: 2026-12-04
check: none
added_by: base
---

## Why

Whatever is passed to a browser component, and whatever a write returns, is sent to the browser, where it can be read even if the screen never shows it. A whole row often carries fields the person looking should not see.

## Incorrect

```ts
export async function getProfile(id: string) {
  const { data } = await supabase.from("profiles").select("*").eq("id", id).single();
  return data; // every column, including the ones this screen never shows
}
```

## Correct

```ts
export async function getProfile(id: string) {
  const { data } = await supabase
    .from("profiles")
    .select("display_name, avatar_url")
    .eq("id", id)
    .single();
  return data;
}
```

Name the columns in every query, and shape what a write returns to what the screen needs.

## Verify

Search `src/server` for `select("*")` and `select()` with no columns: there should be none. Read what each function returns and compare it with what the screen shows.
