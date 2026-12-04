# 0002. OpenSpec and Superpowers are the workflow, here and in every generated app

Date: 2026-12-04
Status: accepted
Decided by: owner

## Context

An agent left alone starts writing code at once, forgets what was agreed by the next session, and says work is done without checking. A person who is not a developer cannot catch this by reading the code. Two open-source tools address the two halves of it: OpenSpec writes down what to build and keeps a record of what was built; Superpowers is a set of skills for how to work (think first, plan, debug in order, verify before claiming).

## Decision

Both ship in every generated app, and this repository is built with both. OpenSpec owns the documents; Superpowers owns the conduct. The generated `AGENTS.md` says which skill applies to which kind of request, so the person does not have to know a command. Superpowers' skills are installed into the app at a pinned commit, all of them, and `AGENTS.md` names `using-superpowers` as the first skill of a session.

Where the two overlap, the guide settles it: the plan lives in the change folder, and testing follows the project's own testing rule.

A generated app's first OpenSpec change is its own set-up (accounts, the database, hosting, the first deploy), so that the person learns the method on work they need done anyway.

## Alternatives

- **Plumbwell's own lightweight plan format.** Less for a beginner to see, but one more thing to maintain and nothing a person can take elsewhere.
- **OpenSpec alone, or Superpowers alone.** Each leaves the other half undone.

## What follows

- Nothing is built here or in a generated app without a change the owner has agreed to; a small fix has a short path.
- The person is shown a short summary and told once what each step is for. They are never required to read the change folder.
- `doctor` compares the installed skills with the lock file.

## Revisit when

Either tool changes its licence or its format in a way that cannot be pinned around, or testing with real people shows the process gets in their way.
