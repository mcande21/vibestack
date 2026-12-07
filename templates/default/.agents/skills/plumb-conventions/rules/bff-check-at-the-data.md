---
id: bff-check-at-the-data
title: Check who is asking, at the data
summary: Every read and every write checks who is asking inside the function itself, never only in a page or the proxy.
tier: always
impact: critical
source: https://nextjs.org/docs/app/guides/authentication
checked: 2026-12-04
check: none
record: 0007
added_by: base
---

## Why

A write can be called by a direct request that never loads the page, so a check made only when the page renders protects nothing. A layout does not run again on every navigation, and the proxy can stop covering a route when its matcher changes. The check that always runs is the one inside the function that touches the data.

## Incorrect

```tsx
// The page checks; the write does not.
export default async function AdminPage() {
  if (!(await isAdmin())) redirect("/sign-in");
  return <form action={deleteAllRecords}>...</form>;
}
```

## Correct

```ts
// src/server/actions/records.ts
"use server";

export async function deleteAllRecords() {
  const person = await requirePerson(); // reads the verified session, or stops here
  if (!person.isAdmin) return { ok: false, message: "You do not have access to this." };
  // ...
}
```

`requirePerson` stands for the app's own helper that reads the verified session (`auth-claims-not-session`). Every function in `src/server/queries` and `src/server/actions`, and every Route Handler, begins by finding out who is asking. The page and the proxy may also check, to send a signed-out person to the sign-in page sooner.

## Verify

Open each function a change adds under `src/server` and each Route Handler. Its first step reads the signed-in person and stops if there is none, unless the data is public on purpose and the change says so.
