# Proposal: Known limits and failures, in plain words

Tracked in: [mcande21/vibestack#39](https://github.com/mcande21/vibestack/issues/39)

## Why

The failures a non-developer meets first are not bugs in their app. They are a free plan's limit, a database that went to sleep, a sign-in that expired, a key of the wrong kind (spec 10). Each arrives as an error written for a developer, and an agent that has not seen it before guesses. These failures are few, known and recognisable, so Plumbwell can meet each with the same plain answer every time: what happened, the link, the steps. The commonest of them, a paused project after a week away, should be found before any command fails (spec 4.5).

## What Changes

- A catalogue of known conditions in the `plumbwell` command, one entry each: how it is recognised, and the response as a link and steps. It lives in the command, so it is updated without changing a skill (spec 10).
- A command that fails with a recognised condition returns the catalogue's response in the agent contract's form: a human-action payload where a person must act, a plain failure otherwise (FR-CONC-005; spec 5.2).
- Limit and billing errors are recognised and turned into a link plus steps (FR-CONC-005).
- A paused Supabase project is detected at the start of a session and the person is guided through restoring it, with an offer to wait and check again (FR-CONC-006; spec 4.5).
- The entries of the product specification's section 10 that do not belong to another change.
- A section in `plumb-concierge` on rendering a catalogue response and on waiting and checking again.
- A number (a limit, a price) is quoted only where its source page is listed in the specification's section 15; otherwise the entry gives the link (spec 10).

Requirements covered: FR-CONC-005, FR-CONC-006. Phase: 1.

## Capabilities

### New Capabilities

- `error-catalogue`: known limits and failures, each recognised and answered the same plain way.

### Modified Capabilities

- None. It adds a section to the skill that `concierge` describes, and one check to `doctor`.

## Impact

- `packages/plumbwell`: the catalogue (a registry, one entry per condition), the function that matches a failure against it, and the paused-project check in `doctor`.
- `skills/plumb-concierge/` and its copy in the template.
- Guides affected: `packages/plumbwell/AGENTS.md` (the catalogue is a registry; where it is and how an entry is added) and `skills/AGENTS.md` if the way a skill gains a section is new.

## Out of scope

- A table without RLS: `add-checks`. A wrong kind of key: `add-secret-capture`. A sign-in address pointing at the wrong place, and a setting missing on one side: the set-up changes and `doctor`. The plan limits shown at the first "ship it": `add-ship-and-undo`. Each of those may add its entry to this catalogue.
- The debug loop for build and database faults (FR-FLOW-006): phase 2.
- Restoring a project for the person. It is their click.

## Needs from the owner

- A Supabase project that is paused, or leave to pause a throwaway one, to see what the tools report. The patterns are otherwise written from documentation and marked as not yet seen.

## Open questions

- D7 (two databases): answered; two free projects means the free-project limit is the first limit most people meet, and the development database is the one that pauses.
- D10 (telemetry): none; an unrecognised failure is not reported anywhere.
- D31: answered 7 Dec 2026 (from wave 0 research). Set-up finds an organisation-owned repository before creating anything on Vercel; whether an agent-authored commit deploys is the first thing tried with a real account; the first-release checklist points to Vercel's terms.

## From wave 0 research

Findings of 4 December 2026 to design to. `docs/research/wave-0-findings.md` has the whole list; nothing here changes a requirement.

- Two walls to add: Vercel's free plan refusing a repository owned by a GitHub organisation, and Vercel's GitHub app not allowed to see the repository (`docs/research/testing-cloud-sandbox.md`). And a host blocked by the agent's network rules, told apart from a service that is down (`docs/research/cloud-agents.md`).

## Needs

- Needs: `add-concierge`, `add-setup-flow`.
- Unblocks: `verify-phase-1`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
