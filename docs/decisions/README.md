# Architecture decision records

A record is written for each decision that is costly to reverse or that shapes how everything after it is built. It is short: the context, the decision, the alternatives, and what would make us revisit it. An agent reads the records that bear on its work before it plans (each directory guide says which).

Smaller rulings go in [`docs/build/decisions.md`](../build/decisions.md). The conventions that follow from these records are in [`docs/conventions.md`](../conventions.md).

## The records

| # | Decision | Status |
|---|---|---|
| [0001](0001-published-protocols-only.md) | Everything VibeStack ships uses published protocols and works in any agent | Accepted |
| [0002](0002-openspec-and-superpowers-are-the-workflow.md) | OpenSpec and Superpowers are the workflow, here and in every generated app | Accepted |
| [0003](0003-skills-hold-judgment-commands-hold-procedure.md) | A skill holds judgment and wording; a command holds procedure | Accepted |
| [0004](0004-derive-state-do-not-store-it.md) | State that can be checked is derived, not stored | Accepted |
| [0005](0005-a-guide-in-every-directory.md) | Every working directory has a guide, and a check keeps the guides true | Accepted |
| [0006](0006-methodology-ships-as-files.md) | The building method ships as files an agent reads: conventions, decision records, guides | Accepted |

## To write when the question is settled

| Decision | Waiting on |
|---|---|
| The data layer of a generated app, and that the browser reaches data only through the server | Open question D3 |
| How Supabase is provisioned | Open question D1 |
| One database until launch | Open question D7 |
| How secrets are captured | Open question D2 |

## Format

Name each file `NNNN-short-title.md`. A record is not edited once accepted, except to mark it replaced.

```
# NNNN. Title

Date: YYYY-MM-DD
Status: proposed | accepted | replaced by NNNN
Decided by: owner | agent

## Context
What forces the decision.

## Decision
What we will do.

## Alternatives
What else was considered, and why not.

## What follows
The conventions and checks this decision creates.

## Revisit when
The signal that this should be looked at again.
```
