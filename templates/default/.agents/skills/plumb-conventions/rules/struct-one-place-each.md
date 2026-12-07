---
id: struct-one-place-each
title: One fixed place for each kind of code
summary: Reads, writes, shared interface parts and helpers each have one fixed place.
tier: always
impact: medium
source: https://nextjs.org/docs/app/getting-started/project-structure
checked: 2026-12-04
check: none
added_by: base
---

## Why

Next.js does not say where code should go; it asks only that a project choose one way and keep to it. With one fixed place for each kind of code, an agent finds what exists before writing it a second time.

## Incorrect

A query written inside a page file, a second `utils` folder, and a button copied into a feature folder.

## Correct

| Kind of code | Place |
|---|---|
| Routes, layouts and pages | `src/app` |
| A feature's own parts | `src/features/<feature>` |
| Reads | `src/server/queries` |
| Writes | `src/server/actions` |
| Design system parts | `src/components/ui` |
| Shared parts built from them | `src/components` |
| Helpers and service clients | `src/lib` |
| Types generated from the database | `src/types/database.ts` |

A new kind of code gets a place by a change that also adds it to this list.

## Verify

Every new file in a change sits in one of the places above. Search before adding: a helper or a part with the same job may already exist.
