---
id: err-plain-to-people
title: A plain sentence for people, the detail for the log
summary: A person sees a plain sentence; the detail goes to the server log, with nothing personal in it.
tier: always
impact: high
source: https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html
check: none
added_by: base
---

## Why

A raw error tells an attacker how the app is built and tells the person nothing they can act on. The detail is still needed to fix the fault, so it goes to the server log, which only the owner reads. A log is kept and copied, so it holds no secret and nothing personal.

## Incorrect

```ts
return { ok: false, message: error.message }; // "duplicate key value violates unique constraint ..."
console.error("save failed", { email, password, error });
```

## Correct

```ts
console.error("recipe save failed", { recipeId, code: error.code });
return { ok: false, message: "We could not save your recipe. Please try again." };
```

The message says what happened and the one thing to do next. The log line names the event and carries ids and error codes: never a key, a password, an email address or the contents of a form.

## Verify

Search the code for `error.message` and `error.stack` in anything returned to a screen: there should be none. Read each log line a change adds and confirm it holds no personal detail.
