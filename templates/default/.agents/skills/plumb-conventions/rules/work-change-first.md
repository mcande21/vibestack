---
id: work-change-first
title: A change comes before the code
summary: New behaviour starts as an OpenSpec change the person has agreed to; a small fix takes the short path.
tier: always
impact: high
source: Decision record 0002
check: changes
fix: Stop editing code. Write the change under openspec/changes (what it does, the data it needs, who may see it, the screens), ask the person for a plain yes, then build from its tasks. If this is a small fix, take the short path. Then run: plumbwell check changes (with --small-fix for a small fix)
record: 0002
added_by: base
---

## Why

The person cannot read code, so the change is the only place they can see what is about to be built and say yes or no. It is also what the next session reads to learn what was agreed. Code written first is code nobody agreed to.

## Incorrect

The person says "let people save recipes" and the agent starts by creating a table and a page.

## Correct

The agent writes a change that says what saving a recipe does, which table it needs, who may read and write each row, and which screens change. It explains the change in plain words, waits for a yes, and then builds the tasks in order, ticking each one.

A typo, a colour or a broken link is a small fix: it takes the short path, with no proposal, and is still recorded.

## Verify

Run `plumbwell check changes`. It fails when code has changed and no change is open.
