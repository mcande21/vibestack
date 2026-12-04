# VibeStack — contributor guide for agents

VibeStack is a CLI (`create-vibestack`) plus an in-repo agent plugin that gives non-technical
builders a production-ready Next.js + Supabase + Vercel app. The product spec in
[`docs/product-spec.md`](docs/product-spec.md) is the source of truth for what to build; if code
and spec disagree, raise it rather than silently picking one.

This file is about working on VibeStack itself. The `AGENTS.md` that ships to end users lives in
`templates/default/` and is a product artifact, not instructions for you.

## Layout

- `packages/create-vibestack/` — the CLI (TypeScript, ESM, Node >= 22, built with `tsc`).
- `templates/default/` — the app + agent plugin that the CLI scaffolds (not built yet).
- `docs/` — product spec and design notes.

## Commands

Run from the repo root with pnpm:

- `pnpm install` — install dependencies
- `pnpm check` — lint, typecheck, test, build (same as CI; run before committing)
- `pnpm format` — auto-fix formatting and lint (Biome)
- `pnpm test` — Vitest

## Conventions

- Keep the CLI's runtime dependencies minimal: it is downloaded by `npx` on every first run.
- CLI logic takes its I/O as parameters (see `run(argv, out)`) so it can be tested without
  spawning processes.
- Never write real secrets into the repo, fixtures, or test snapshots.
- Facts about Supabase, Vercel, and agent tooling change quickly. Check current docs before
  relying on a CLI flag, env var name, or URL, and update spec §15 when one changes.
