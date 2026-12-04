# 0009. Two databases from the first day

Date: 2026-12-04
Status: accepted
Decided by: owner

## Context

A beginner's instinct is one database for everything. Then a bad migration or a test run during development hits the only data there is. A local database would separate the two, but it needs Docker, which VibeStack does not rely on.

## Decision

A generated app has two Supabase projects from set-up: development and production. The person's machine, cloud agents and Vercel previews use development. Only Vercel's production deployment uses production. A migration reaches production as its own step, which shows the change and asks for a yes.

## Alternatives

- **One database until launch.** Simpler, and leaves a free project spare, but nothing protects the data until the split, and the split itself is a risky day.
- **Supabase branching.** The better long-term answer; a paid feature.

## What follows

- One app uses both projects of Supabase's free plan. The set-up change says so before the second is created.
- Settings exist twice, and `doctor` checks that the two sets are not crossed.
- The agent's MCP connection may write to development and only read production.

## Revisit when

Supabase changes the free plan's project limit, or branching becomes free.
