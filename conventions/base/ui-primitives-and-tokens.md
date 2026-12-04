---
id: ui-primitives-and-tokens
title: Design system parts and theme tokens
summary: Screens are built from the parts in src/components/ui and the theme's tokens; no raw colours.
tier: directory
scope: src/components
impact: medium
source: https://ui.shadcn.com/docs/theming
checked: 2026-12-04
check: none
added_by: base
---

## Why

The app's look is defined once, as named tokens. A screen that uses the tokens changes with the theme and works in dark mode; a colour typed into one component stays behind and the app slowly stops looking like one thing. The parts in `src/components/ui` already handle keyboard use and screen readers.

## Incorrect

```tsx
<button className="bg-[#1d4ed8] text-white" style={{ color: "#fff" }}>Save</button>
```

## Correct

```tsx
import { Button } from "@/components/ui/button";

<Button>Save</Button>
<div className="bg-primary text-primary-foreground">Saved</div>
```

Tokens come in pairs: a surface such as `primary` and the text that sits on it, `primary-foreground`. If a part is missing, add it to `src/components/ui` the design system's own way; if a colour is missing, add a token to the theme and record why in `DESIGN.md`.

## Verify

Search `src` outside the theme file for `#` followed by three or six hex digits, `rgb(` and `hsl(`: there should be none.
