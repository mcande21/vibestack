---
id: docs-check-before-relying
title: Read the installed version's documentation first
summary: Read the installed version's documentation before using a Next.js, Supabase or Vercel API.
tier: always
impact: high
source: https://nextjs.org/docs/app/guides/ai-agents
checked: 2026-12-04
check: none
added_by: base
---

## Why

These services change faster than an agent's memory of them: names are replaced, defaults move, and an old way keeps half working. The documentation that matches the installed version is right; memory is a guess.

## Incorrect

Writing a `middleware.ts` file from memory, in an app whose Next.js version has renamed it.

## Correct

For Next.js, read the guide that ships inside the installed package, under `node_modules/next/dist/docs/`, before writing code that uses an API. For Supabase and Vercel, use the documentation tool or skill your environment has, or the service's own documentation site, and check the command's own help for a flag. Heed a deprecation notice. If the documentation and a rule here disagree, stop and say so.

## Verify

When a change uses an API for the first time, its notes name the page that was read.
