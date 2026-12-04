# Guide for agents: `docs`

## What this directory is for

Everything written for people and agents that is not code: the product specification (the source of intent) and the records of how the build is going. It is read far more than it is edited.

## Layout

- `docs/spec/01-product-specification.md`: the product specification. Requirements carry stable IDs (`FR-SCAF-`, `FR-FLOW-`, `FR-CONC-`, `FR-METH-`, `FR-UI-`).
- `docs/spec/plumbwell-product-specification.pdf`: the same document laid out for people to read. Built by `scripts/spec-pdf/build.py`, never edited; rebuild it when the specification changes.
- `docs/conventions.md`: names, the shape of the code and the system, how commands behave. Every guide sends its reader here.
- `docs/decisions/`: the decision records, one file each, and `docs/decisions/README.md`, their list and format.
- `docs/build/decisions.md`: every smaller ruling, who made it and why.
- `docs/build/open-questions.md`: what waits on the owner, each with the default used meanwhile.
- `docs/build/build-plan.md`: a hand-written draft of the first phase as a list of changes.
- `docs/README.md`: how to read all of it.

## Before you work here

- `docs/conventions.md`: the names, the shape of the code and the habits that apply everywhere.
- `docs/decisions/README.md`: the list itself, before adding a record.
- `docs/README.md`, "How to read it".
- `docs/build/decisions.md` before acting on anything the specification leaves open: a row there overrides the specification and any proposal.

### Skills

None.

## Conventions

- **`docs/spec/` is the owner's.** An agent edits it only when the owner asks, or to record a decision the owner has made. Where built behaviour differs from its wording, record the difference in `docs/build/decisions.md` and say so in the pull request.
- **A requirement ID is never reused or renumbered.** A new requirement takes the next number in its group; a dropped one keeps its number and is marked dropped.
- **A decision goes in the right place** (`docs/conventions.md`, section 8): a record in `docs/decisions/` when it is costly to reverse, a row in `docs/build/decisions.md` otherwise. An accepted record is not edited except to mark it replaced.
- **A convention is changed through an OpenSpec change**, with the reason recorded; never by editing `docs/conventions.md` alone.
- **A decision is recorded when it is made**, with the date, who made it ("Owner" or "Agent") and why. When it answers an open question, mark that row answered in the same commit.
- **A fact about an outside service names where it was checked and when.** The specification's section 15 is the list; add to it when you rely on a new one.
- **Plain English, conclusion first.** The owner reads short reports: what was done, what was not, what waits on the owner.
- **Never a key, token, project identifier, person's name or email address** in any document.

## Testing here

- `pnpm guides:check` checks paths only in the `AGENTS.md` guides, not in other documents. Check links you add elsewhere by opening them.
- Nothing else is tested: these are documents. Biome does not read Markdown.

## How it connects

- **Feeds:** `openspec` (every change cites a requirement ID or a section of `docs/spec`) and every directory through `docs/build/decisions.md`.
- **Generated:** nothing yet. `docs/build/build-plan.md` becomes generated when the fleet workflow starts.

## When to change this guide

When a folder is added to `docs`, when a document every guide must name is added, when who may edit a folder changes, or when a document becomes generated. The change that does it updates this guide in the same pull request and names it in its proposal.
