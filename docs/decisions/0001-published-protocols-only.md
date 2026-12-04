# 0001. Everything VibeStack ships uses published protocols and works in any agent

Date: 2026-12-04
Status: accepted
Decided by: owner

## Context

People who will use VibeStack already have a coding agent, and it is not the same one for everybody. Each agent has its own plugin format, its own hooks and its own commands. Building on one of them would make VibeStack a product for that agent's users only, and would break when that agent changes.

Three formats are published and read by many agents: Agent Skills (a `SKILL.md` in a folder), `AGENTS.md`, and the Model Context Protocol.

## Decision

Everything VibeStack ships is an Agent Skill, an `AGENTS.md` or an MCP configuration, kept in the generated app's own repository. Nothing may depend on a feature only one agent has. A plugin for one agent is an optional way in that holds nothing the repository does not also hold. A hook is an optimisation, never the only thing that makes a step happen.

## Alternatives

- **A Claude Code plugin as the product.** One install and dependencies handled for us, but one agent only.
- **A plugin per agent, each complete.** Several products to keep working, and behaviour that drifts between them.

## What follows

- Skills are written once, in `skills`, in the published format.
- Outside skills are installed into the app with a lock file, so they are the same for every agent and every teammate.
- Any step a hook would do is also written in the generated `AGENTS.md`.
- No plugin is built in the first phase.

## Revisit when

A plugin format becomes a shared standard, or testing shows that an agent does not follow `AGENTS.md` reliably enough without a hook.
