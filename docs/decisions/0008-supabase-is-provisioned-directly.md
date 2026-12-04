# 0008. Supabase is provisioned directly, not through the Vercel Marketplace

Date: 2026-12-04
Status: accepted
Decided by: owner

## Context

A Supabase project can be created with Supabase's own command-line tool or through Vercel's Marketplace. The Marketplace means one account and one bill, but it ties the Supabase organisation to the Vercel team, and the two vendors' documentation disagrees on whether it can be driven from the command line.

## Decision

`vibestack setup` creates the Supabase project with the Supabase command-line tool and the Vercel project with Vercel's, then writes the settings in both places itself.

## Alternatives

- **The Vercel Marketplace.** Fewer accounts for the person, but an unproven path and a tie between the two services that is hard to undo.

## What follows

- A person creates two accounts; the concierge walks them through both.
- VibeStack owns the copying of settings between the two services, and `doctor` checks it.
- The Marketplace path stays a spike.

## Revisit when

The spike shows the Marketplace can be driven end to end from the command line.
