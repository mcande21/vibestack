---
id: work-checks-before-done
title: Run the checks before saying it is done
summary: Run the checks before saying work is done, and tell the person what ran and what happened.
tier: always
impact: high
source: https://github.com/obra/superpowers
check: none
added_by: base
---

## Why

"It should work" is a guess. The person cannot tell a guess from a fact, so every claim that work is finished has to rest on checks that ran just now, after the last edit.

## Incorrect

"I've added the form and it should work now."

## Correct

Run `plumbwell check` after the last edit. Then report: "The checks passed: secrets, access rules, the browser boundary, types and the build. I have not tried the form on a phone." If a check fails, fix what it names and run it again; never skip a check to get past it.

## Verify

The last message of a piece of work names the checks that ran and their result, and nothing was edited after they ran.
