---
version: alpha
name: "My App"
description: "The look of this app: its colours, type, corners and spacing."
colors:
  background: "#ffffff"
  on-background: "#0a0a0a"
  surface: "#ffffff"
  on-surface: "#0a0a0a"
  primary: "#171717"
  on-primary: "#fafafa"
  secondary: "#f5f5f5"
  on-secondary: "#171717"
  muted: "#f5f5f5"
  on-muted: "#6b6b6b"
  accent: "#f5f5f5"
  on-accent: "#171717"
  destructive: "#c70a14"
  border: "#e5e5e5"
  ring: "#a1a1a1"
typography:
  heading:
    fontFamily: Geist
    fontWeight: 600
    letterSpacing: -0.01em
  body:
    fontFamily: Geist
    fontSize: 16px
    lineHeight: 1.5
  mono:
    fontFamily: Geist Mono
rounded:
  lg: 10px
spacing:
  unit: 4px
components:
  page:
    backgroundColor: "{colors.background}"
    textColor: "{colors.on-background}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.lg}"
  button-secondary:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.on-secondary}"
  button-destructive:
    backgroundColor: "{colors.background}"
    textColor: "{colors.destructive}"
  quiet-panel:
    backgroundColor: "{colors.muted}"
    textColor: "{colors.on-muted}"
  menu-item-hover:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
  input:
    backgroundColor: "{colors.background}"
    textColor: "{colors.on-background}"
    rounded: "{rounded.lg}"
---

# My App

## Overview

This file is the one place that says how My App looks. Nobody has yet said who the app is for; when that is known, say it here. Plain and quiet, so that the content is what a person notices.

The tokens at the top of this file are the source of the app's theme. After changing one, run `npx plumbwell design build`: it writes the theme into the marked part of `src/app/globals.css`, for light and for dark. That part is never edited by hand. To choose the look again from a few plain answers, run `npx plumbwell design init --help`.

## Colors

No colour has been chosen yet, so the look is greys: nearly black for the main action, white for the page.

- `primary` is for the one main action on a page, and for links. `on-primary` is the text on it.
- `background` is the page and `surface` is a card, a dialog or a menu. `on-background` and `on-surface` are their text.
- `secondary` is for an action that matters less. `muted` is a quiet panel, and `on-muted` is text that matters less, such as a caption.
- `accent` is what a row or a menu item turns when the pointer is over it.
- `destructive` is only for an action that cannot be undone, and for an error. It is darker than the usual red so that it can be read on the pale red behind it.
- `border` is every line and the edge of every field. `ring` is the outline of whatever the keyboard is on.

Every text colour meets the contrast standard (4.5 to 1) against what it sits on. Keep that true when changing one.

The dark theme is worked out from these colours when the theme is built: the page turns dark, the text turns pale, and a coloured `primary` keeps its hue. To set a dark colour yourself, add a group named `dark` under `colors` with the same names, for example `dark:` and under it `primary: "#8ab4f8"`.

## Typography

Headings are in Geist and body text is in Geist; code is in Geist Mono. Body text is 16 pixels, and no text a person must read is under 12.

The app's layout, `src/app/layout.tsx`, loads the fonts. A font named here that the layout does not load falls back to the device's own font, so add it there first, with a variable named `--font-` and the font's name in lower case with hyphens.

## Layout

Spacing goes in steps of `spacing.unit` (4px): every gap, padding and size in the app is a whole number of steps, so things line up. Lay a page out for a phone first, then let it widen.

## Shapes

Corners are rounded by `rounded.lg` (10px) on cards, fields and buttons. Smaller and larger corners are worked out from it, so changing this one value changes them all.

## Components

The basic parts (button, card, field and the rest) are in `src/components/ui/` and take their colours, corners and fonts from the theme. The pairs under `components` above say which text colour goes on which background.

## Do's and Don'ts

- Do use the theme's names in code (`bg-primary`, `text-muted-foreground`, `rounded-lg`), so a change here reaches every page.
- Don't write a colour, a font or a corner size straight into a page.
- Do keep one main action on a page in `primary`.
- Don't edit the marked part of `src/app/globals.css`. Change this file and build the theme again.
