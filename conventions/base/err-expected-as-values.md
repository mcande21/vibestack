---
id: err-expected-as-values
title: An expected failure is a value
summary: An expected failure is returned as a value; an exception means a bug.
tier: always
impact: medium
source: https://nextjs.org/docs/app/getting-started/error-handling
checked: 2026-12-04
check: none
added_by: base
---

## Why

Next.js separates the two: an expected failure, such as a title already in use, is returned so the screen can show it beside the form, while an uncaught exception shows the error page. Throwing for an ordinary failure sends the person to an error page for something they could have fixed in place.

## Incorrect

```ts
export async function createRecipe(prevState: unknown, formData: FormData) {
  // ...
  if (titleTaken) throw new Error("Title taken");
}
```

## Correct

```ts
export async function createRecipe(prevState: unknown, formData: FormData) {
  // ...
  if (titleTaken) return { ok: false, message: "You already have a recipe with that title." };
  return { ok: true };
}
```

Every write returns the same shape, `{ ok: true, ... }` or `{ ok: false, message }`, and the form shows the message. Throw only for what should never happen.

## Verify

Search `src/server/actions` for `throw`. Each one marks something that cannot happen in normal use, not a failure a person can cause.
