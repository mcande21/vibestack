# 0005. Every working directory has a guide, and a check keeps the guides true

Date: 2026-12-04
Status: accepted
Decided by: owner

## Context

An agent starts each session knowing nothing. One long instruction file is read badly and goes out of date; conventions that live only in people's heads do not exist for an agent. The owner's WildSignal repository solved this with a short guide in every working directory and a script that fails the build when a guide falls behind the code.

## Decision

Every working directory has an `AGENTS.md` with the same seven sections, and a one-line `CLAUDE.md` beside it. The root guide holds only what applies everywhere and a table of the others. `pnpm guides:check` fails on a missing guide or section, a path or skill that does not exist, a guide the root does not list, a guide that is too long, or a guide that does not send its reader to the conventions. A change that alters a convention updates the guide in the same pull request.

## Alternatives

- **One root file.** Simple, but too long to be read and nobody's job to keep.
- **Guides without a check.** They rot.

## What follows

- One rule lives in one guide; the others point to it.
- A new working directory arrives with its guide and its row in the root table.
- Generated apps carry the same pattern (product specification, section 7.6).

## Revisit when

Agents reliably find conventions from the code alone.
