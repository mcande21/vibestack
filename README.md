# VibeStack

A zero-config CLI plus an in-repo agent plugin that gives vibe coders a production-ready
Next.js + Supabase + Vercel app from their first prompt — with an agent that walks them through
the few steps only a human can do.

**Status:** pre-alpha. The repo is scaffolded; the product is specified but not built.

- Product spec: [`docs/product-spec.md`](docs/product-spec.md)
- Contributor and agent guide: [`AGENTS.md`](AGENTS.md)

## Development

Requires Node >= 22 and pnpm 10.

```bash
pnpm install
pnpm check
```

| Path | What |
| --- | --- |
| `packages/create-vibestack` | The `npx create-vibestack` CLI |
| `templates/default` | The scaffolded app and agent plugin |
| `docs` | Product spec |
