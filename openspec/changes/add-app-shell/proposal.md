# Proposal: The app shell

Tracked in: [mcande21/vibestack#22](https://github.com/mcande21/vibestack/issues/22)

## Why

Every app ends up needing the same frame: a way in, a way around, an account page, and something sensible to show when a page is loading, empty, missing or broken. An agent asked for a first feature with none of that in place builds it badly and differently each time. The skeleton therefore ships the frame and the two shapes every feature copies, a form and a list, and still no example feature (spec 7.5).

## What Changes

- A signed-out layout (landing, sign-in, sign-up) and a signed-in layout with navigation, a user menu, a light and dark switch and sign-out (FR-UI-001).
- An account page: change name, change password, delete the account after a yes (FR-UI-001). It is the worked form.
- Error, not-found, loading and empty states (FR-UI-001).
- One worked form (schema validation, the error beside its field, a pending state, a toast on success) and one worked list (its loading, empty and error states) that follow the conventions (FR-UI-004).
- A style page showing every token and primitive, in development only (FR-UI-005).
- A title and a description on every page, a favicon and a share image (FR-UI-007).

Requirements covered: FR-UI-001, FR-UI-004, FR-UI-005, FR-UI-007. Phase: 1.

## Capabilities

### New Capabilities

- `app-shell`: the frame and the worked patterns a generated app has before its first feature.

### Modified Capabilities

- None.

## Impact

- `templates/default`: `src/app` (layouts, account, states, style page), `src/components`, `src/features`, `src/server`.
- Guides affected: `templates/AGENTS.md` (layout).

## Out of scope

- Sign-in itself and the `profiles` table: `add-auth-and-starter-schema`.
- `DESIGN.md` and the theme: `add-design-file`.
- The checks on design: `add-design-checks`.
- A designed public landing page: a library entry (Hallmark).
- An admin screen for managing other people. The role exists; a screen for it is the person's first feature or a library entry.

## Needs from the owner

- A Supabase project to try the account page against.

## Open questions

- D14 (what the skeleton contains): answered, the product specification's section 7.5.
- None of the other rows affects this change.
- D38: answered 7 Dec 2026 (from wave 0 research). The template changes the colour pair; the rule stays strict.

## From wave 0 research

Findings of 4 December 2026 to design to. `docs/research/wave-0-findings.md` has the whole list; nothing here changes a requirement.

- shadcn's stock destructive colour pair measures 4.0 to 1 and fails the contrast rule that blocks; the template's pair must meet it before the design checks arrive (`docs/research/design-tools.md`).

## Needs

- Needs: `add-auth-and-starter-schema`, `add-design-file`.
- Unblocks: `verify-phase-1`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
