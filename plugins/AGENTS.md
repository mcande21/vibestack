# Guide for agents: `plugins`

## What this directory is for

Optional wrappers, one per agent that has a plugin system, so that "install Plumbwell" works where a person expects it. A wrapper holds a start command and the concierge skill, and declares Superpowers as a dependency where the agent's format allows. Nothing is here yet, and none is planned for the first phase: Plumbwell is agent-neutral from the start (decision record 0001).

## Layout

- One folder per agent, named for the agent, in that agent's own plugin format.
- What a wrapper is for is in `docs/spec/01-product-specification.md`, section 5.1.

## Before you work here

- `docs/conventions.md`: the names, the shape of the code and the habits that apply everywhere.
- `docs/decisions/README.md`: record 0001.
- `docs/spec/01-product-specification.md`, sections 5.1 and 9.1.
- `docs/build/decisions.md`: the owner's ruling that Plumbwell works with any agent and uses published protocols.
- The agent's current plugin documentation. Plugin formats change often.

### Skills

- `context7`: if your session has it, before writing any plugin manifest. Follow the documentation, not memory.

## Conventions

- **A wrapper adds nothing the repository of a generated app does not also hold.** If a person never installs a plugin, Plumbwell works the same. A plugin is a way in, never a requirement.
- **Skills are copied from `skills`**, never written here.
- **A hook is an optimisation.** Whatever a hook does, the generated app's own guide also tells the agent to do.
- **Dependencies are declared in the agent's own way**, with a version range, and the manifest says where the fact was checked and when.
- **One agent's wrapper never shapes the product.** A feature that would work in only one agent does not go in.

## Testing here

- `pnpm skills:check` compares each skill copied into a wrapper with its source under `skills`. There is none yet. Nothing else is tested yet. A wrapper is checked by installing it in its agent and starting a new app.

```sh
pnpm skills:check
pnpm guides:check
```

## How it connects

- **Copies from:** `skills`.
- **Runs:** `packages/create-plumbwell`, through `npx`.
- **Depends on:** Superpowers, declared in the manifest; the generated app also carries Superpowers' skills itself, so the dependency is a convenience.

## When to change this guide

When the first wrapper is added, or when an agent's plugin format changes what a wrapper can hold. The change that does it updates this guide in the same pull request and names it in its proposal.
