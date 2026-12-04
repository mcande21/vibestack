# 0006. The building method ships as files an agent reads: conventions, decision records, guides

Date: 2026-12-04
Status: accepted
Decided by: owner

## Context

What separates software that lasts from software that collapses is mostly method: consistent names, a clear line between the browser and the server, changes to a database made in a safe order, decisions written down with their reasons. An experienced team carries this in its habits. A person building with an agent has no such team, and the agent has no habits; it has what it reads at the start of a session.

## Decision

VibeStack carries the method in plain files placed where an agent will read them, and in tools that hold the agent to them:

- a conventions document (names, the shape of the code, the shape of the system, how changes are made safely);
- a list of decision records, each with its reasons, which the agent adds to when a costly choice is made;
- a guide in every working directory that points to both;
- skills and commands that apply them, and checks that fail when they are broken.

This repository is built the same way, so the method is tested on ourselves first.

## Alternatives

- **Put it all in skills.** A skill is loaded only when its description matches; a convention must hold all the time.
- **Put it all in one instruction file.** Too long to be followed.
- **Rely on lint rules alone.** A rule can forbid, but cannot explain or teach.

## What follows

- `docs/conventions.md` and `docs/decisions/` here, and their counterparts in the template.
- Every directory guide names the conventions under "Before you work here"; the guides check enforces it.
- A convention that matters has a check where one is possible; the prose says why.

## Revisit when

The files grow past what an agent reads in full; then split by area before adding more.
