---
id: ui-next-parts
title: Use the framework's own parts
summary: Links, images and fonts use Link, next/image and next/font; an error page and a not-found page exist.
tier: directory
scope: src/app
impact: medium
source: https://nextjs.org/docs/app/guides/production-checklist
checked: 2026-12-04
check: none
added_by: base
---

## Why

The framework's parts do work a plain tag does not: `Link` moves between pages without a full reload, the image component sends each device a suitably sized picture and holds its space so the page does not jump, and the font module serves fonts from the app itself. Without an error page and a not-found page, a person who hits a fault has no way back.

## Incorrect

```tsx
<a href="/recipes">Recipes</a>
<img src="/hero.png" />
```

## Correct

```tsx
import Image from "next/image";
import Link from "next/link";

<Link href="/recipes">Recipes</Link>
<Image src="/hero.png" width={1200} height={600} alt="A table laid for dinner" />
```

`src/app` holds `error.tsx`, `global-error.tsx` and `not-found.tsx`, each with a plain sentence and a way back. Every image has an `alt` that says what it shows, or an empty one if it is decoration.

## Verify

Search `src` for `<a href="/` and `<img`: there should be none. The three files named above exist under `src/app`.
