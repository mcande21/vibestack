---
id: work-record-decisions
title: Record a choice that is costly to reverse
summary: A choice that is costly to reverse gets a decision record in the same change.
tier: always
impact: medium
source: https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions
check: none
added_by: base
---

## Why

In six months neither the person nor a new session will remember why the app is built the way it is. A short record of the choice, its reasons and what was turned down stops the next session from undoing it by accident.

## Incorrect

A change swaps the email service for another one, and the only trace is the diff.

## Correct

The same change adds a numbered file to `docs/decisions/` with the context, the decision, the alternatives and what follows from it. A choice that is cheap to undo (a label, a colour, a file's name) needs no record.

## Verify

Read the change. If it picks a service, changes how data is stored or reached, or changes how sign-in works, `docs/decisions/` has a new record in the same pull request.
