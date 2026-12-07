---
id: struct-by-feature
title: Code lives under its feature
summary: Code lives under its feature; a feature never imports another feature, and imports flow one way.
tier: always
impact: high
source: https://feature-sliced.design/docs/get-started/overview
check: imports
fix: Move the shared code to its shared place (src/components for interface parts, src/lib for helpers) and import it from there in both features. Never import one folder of src/features from another.
added_by: base
---

## Why

When each feature keeps to its own folder, a change to one cannot quietly break another, and a feature can be removed by deleting its folder. Imports that cross between features turn the app into a knot that neither the person nor an agent can change safely.

## Incorrect

```ts
// src/features/recipes/recipe-card.tsx
import { formatPrice } from "@/features/shopping/format-price";
```

## Correct

```ts
// src/features/recipes/recipe-card.tsx
import { formatPrice } from "@/lib/format-price";
```

Imports flow one way: `src/app` uses features, features use `src/components`, `src/lib` and `src/server`, and nothing shared imports from a feature.

## Verify

Run `plumbwell check imports`.
