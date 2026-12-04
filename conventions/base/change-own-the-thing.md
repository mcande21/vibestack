---
id: change-own-the-thing
title: A write reads ownership again on the server
summary: A write takes an id and the change, and reads ownership again on the server.
tier: always
impact: critical
source: https://nextjs.org/docs/app/guides/data-security
checked: 2026-12-04
check: none
added_by: base
---

## Why

A schema checks the shape of what was sent, not whether this person may touch that thing. If the browser can send an id, it can send someone else's id. Row Level Security refuses such a write underneath; the app's own check is the second lock and gives the person a plain answer.

## Incorrect

```ts
export async function renameRecipe(input: { id: string; ownerId: string; title: string }) {
  // Believes the owner the browser sent.
  await supabase.from("recipes").update({ title: input.title }).eq("id", input.id);
}
```

## Correct

```ts
export async function renameRecipe(input: { id: string; title: string }) {
  const person = await requirePerson();
  const { data: recipe } = await supabase
    .from("recipes")
    .select("id, owner_id")
    .eq("id", input.id)
    .single();
  if (!recipe || recipe.owner_id !== person.id) {
    return { ok: false, message: "That recipe was not found." };
  }
  // now make the change
}
```

Never accept an owner, a role or a price from the browser. Read it on the server.

## Verify

Read the input of each write a change adds. It holds an id and the fields being changed, and nothing that says who the person is or what they may do.
