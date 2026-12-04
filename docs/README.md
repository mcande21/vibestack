# Plumbwell documents

This folder holds the product specification for Plumbwell and the records of how it is being
built. Nothing in the specification is built yet.

## What is here

| Document | What it covers |
|---|---|
| [Product specification](spec/01-product-specification.md) | The document to build from: who Plumbwell is for, the journeys, the architecture, the requirements, what a generated app contains, provisioning, security, the roadmap |
| [Conventions](conventions.md) | How Plumbwell is built: names, the shape of the code and the system, how commands behave |
| [Decision records](decisions/README.md) | The choices that are costly to reverse, each with its reasons |
| [Decisions](build/decisions.md) | Every smaller ruling, who made it and why. Overrides the specification where they differ |
| [Open questions](build/open-questions.md) | What is waiting on the owner, with the default the build uses meanwhile |
| [Build plan](build/build-plan.md) | The first phase as waves of changes, with what each needs. Generated from `build/roadmap.json` |

## How to read it

- For a 10-minute overview: sections 1 to 4 of the product specification.
- Before building: sections 5 to 8, then the decisions.
- Before deciding anything: the open questions, and section 12 (risks and what has not been checked).

Requirements carry stable IDs (`FR-SCAF-001`, `FR-FLOW-010` and so on). An OpenSpec change
cites the IDs it builds.

## What to know before relying on it

- The specification was written with AI assistance. Facts about Supabase, Vercel and agent
  tools were checked against the pages listed in its section 15 on 4 December 2026. They change
  often; check again before building on one.
- Anything marked *(verify)* was not confirmed.
- The hosted app builders named in section 2.3 are described from general knowledge, not from a
  current review.
