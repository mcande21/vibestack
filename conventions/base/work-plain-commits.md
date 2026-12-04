---
id: work-plain-commits
title: A commit message is one plain sentence
summary: A commit message is one plain sentence: what changed and why.
tier: always
impact: medium
source: Owner's decision, 4 December 2026
check: none
added_by: base
---

## Why

The history is read by a person who is not a developer and by agents that were not in the session. A plain sentence serves both; typed prefixes and shorthand serve neither.

## Incorrect

```text
feat(recipes): impl save w/ RLS
```

## Correct

```text
People can save a recipe; only its owner can see or change it
```

## Verify

Read the last few commit messages. Each is a sentence a person outside the session can follow, with no typed prefix.
