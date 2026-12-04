# 0003. A skill holds judgment and wording; a command holds procedure

Date: 2026-12-04
Status: accepted
Decided by: agent

## Context

A skill is a prompt. A skill that lists shell steps ("add the key to the settings file, check it is ignored by Git, then set it on the host for three environments") is carried out a little differently by every model on every run, and nobody can test it. The steps that matter most (provisioning, secrets, health checks) are exactly the ones that must be the same every time.

## Decision

If a step can be a command with an exit code, it is a command. Plumbwell ships a `plumbwell` command that lives inside the generated app for this. A skill decides when to run a command, reads its result, and talks to the person. Every command follows one contract: it works with no terminal, prints JSON on request, can be run again safely, and has a distinct exit code for "a person must do something", with the words to say.

## Alternatives

- **Skills only.** Nothing to install, but untestable and inconsistent.
- **Commands only.** Testable, but a command cannot hold a conversation or use judgment.

## What follows

- Two command-line tools: one that creates the app, one that lives in it.
- The contract in `docs/conventions.md`, section 4.
- A link or a message that is wrong is fixed in one place, the command.

## Revisit when

Agents become reliable enough at multi-step procedure that the command layer is only overhead.
