# Proposal: The library's shape, and connecting a service

Tracked in: [mcande21/vibestack#41](https://github.com/mcande21/vibestack/issues/41)

## Why

The skeleton is small on purpose. Everything else a growing app needs, such as file uploads, email, payments and backups, lives in the library, and entries are built in the order people need them (spec 7.5, 14). Before the first entry is written its shape must be fixed, or each entry invents its own. Most entries connect an outside service, and that path is where a person is most likely to paste a key into chat or stall on a dashboard, so it is defined once and every entry follows it (spec 4.4; FR-CONC-004).

## What Changes

- What a library entry is: an Agent Skill in `library/<practice>/` whose description is the person's problem in their words, whose body tells the agent how to apply it to a Plumbwell app as an OpenSpec change, whose `references` teach the practice and say what it costs, and whose `assets` hold the files it adds (spec 7.5).
- A starting point for an entry, and a check in this repository that every entry has that shape.
- How an entry reaches an app: fetched from the Plumbwell repository with the `skills` installer, recorded in `skills-lock.json`, and applied as an OpenSpec change the person says yes to. Entries are not installed into a new app (spec 7.5).
- The path every service connection follows: the change is written, the agent gives the link to the exact key page and says which key to copy, the key is stored safely, it is written for each environment, and a harmless call proves it works (FR-CONC-004; spec 4.4).
- The lines in a generated app's guide that say the library exists and how to look in it.

Requirements covered: FR-CONC-004. Phase: 1 (the foundation; the entries themselves are built alongside both phases, spec 14).

## Capabilities

### New Capabilities

- `library`: what an entry is, how it reaches an app, and the path a service connection follows.

### Modified Capabilities

- None.

## Impact

- `library`: the starting point for an entry and an index.
- `packages/plumbwell`: the command that verifies a connected service's key with a harmless call, as a line in the registry.
- `scripts`: the check of an entry's shape, inside `pnpm guides:check` or beside it.
- Guides affected: `library/AGENTS.md` (the first structure arrives; its "When to change this guide" names this), `packages/plumbwell/AGENTS.md`, `scripts/AGENTS.md`.

## Out of scope

- Any entry itself. File uploads and an email service come first, each as its own change.
- An entry bringing its own rule files and rebuilding the app's rule set (FR-METH-006, Phase 2).
- `doctor` suggesting an entry when it sees a need: with the entry that it suggests.
- Storing a secret: `add-secret-capture`. This change calls it.
- Publishing the library anywhere public. The repository stays private until the owner chooses a licence (D11), so fetching an entry is tried from a local path or a private address meanwhile.

## Needs from the owner

- Nothing now. Fetching entries from the repository by people outside it waits on D11.

## Open questions

- D15 (how an entry is fetched): answered, the `skills` installer, from this repository.
- D16 (which entries come first): answered; superseded in order by the product specification's section 14: file uploads and an email service first.
- D11 (licence): deferred. Default: the repository is private, so the fetch is tried from a local path.

## Needs

- Needs: `add-workflow-layer`, `add-secret-capture`, `add-concierge`.
- Unblocks: `verify-phase-1`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
