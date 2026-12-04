# 0004. State that can be checked is derived, not stored

Date: 2026-12-04
Status: accepted
Decided by: agent

## Context

The first draft kept a file recording which set-up steps were done. Such a file goes stale without anyone touching it: a sign-in expires, a free database pauses after a quiet week, a teammate clones the repository onto a machine where nothing is signed in. An agent that trusts the file fails in the middle of a task.

## Decision

Whether a person is signed in, whether a project exists and is awake, whether settings are complete: none of it is stored. `plumbwell doctor` works it out each time from the real thing. Only what cannot be derived is kept: the identity of the project (committed, no secrets) and, on one machine, where an interrupted set-up stopped.

## Alternatives

- **A stored checklist.** Fast, and wrong as soon as anything changes outside the repository.

## What follows

- `doctor` is the one source of "what is the state", and its checks are a registry.
- A quick mode that skips the network, for the start of a session.
- A generated app's set-up tasks are ticked from what `doctor` finds, not from memory.

## Revisit when

The checks become too slow to run at the start of every session even in quick mode.
