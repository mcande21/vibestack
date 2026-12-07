---
id: ui-client-at-the-leaf
title: 'use client' only at the leaf
summary: 'use client' goes only on small interactive files at the edge of a screen.
tier: directory
scope: src/components
impact: medium
source: https://nextjs.org/docs/app/getting-started/server-and-client-components
checked: 2026-12-04
check: none
added_by: base
---

## Why

Once a file is marked `'use client'`, everything it imports is sent to the browser as well. Marking a page or a layout pulls most of the app into the browser, slows it down, and puts code near the browser that was meant to stay on the server.

## Incorrect

```tsx
// src/app/recipes/page.tsx
"use client"; // the whole page, and all it imports, now runs in the browser
```

## Correct

```tsx
// src/features/recipes/like-button.tsx
"use client";

export function LikeButton({ likes }: { likes: number }) { /* state and a click handler */ }
```

The page stays a Server Component, reads the data, and passes the button only the fields it uses.

## Verify

Search for `"use client"`. Each file that has it handles a click, typing or browser state, and none is a `page.tsx` or a `layout.tsx`.
