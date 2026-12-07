# Proposal: The concierge

Tracked in: [mcande21/vibestack#38](https://github.com/mcande21/vibestack/issues/38)

## Why

A few steps of getting an app live can only be done by a person: making an account, signing in, clicking a button on a service's page. These are where a non-developer gives up, because an agent left to itself gives five instructions across three websites, in jargon, with no link (spec 2.2, 6.4). Plumbwell never does these steps for the person and never works around a human check; what it can do is make each one small, exact and checked. That is the concierge: one skill that every command's "a person must do something" result is handed to.

## What Changes

- A new skill, `plumb-concierge`, in `skills/`, copied into the template (spec 7.1).
- It detects a missing GitHub, Supabase or Vercel account or sign-in from `doctor` and from a command's human-action payload, gives the exact link, starts with GitHub and recommends signing in to the others with it, and checks the result itself by running the payload's `verify` command (FR-CONC-001; spec 5.2).
- It is mostly a renderer of the payload: the wording and the link come from the command, so a broken link is mended in one place (spec 5.2; decision record 0003).
- Every message follows the voice rules: one action, what the person will see, the exact address, how long it takes, no jargon without a short gloss, never a stack trace, and what to reply (FR-CONC-007; spec 6.4).
- It never creates an account, accepts terms or enters payment details, and never works around a human check (spec 11.1).
- For anything the agent's environment manages (opening a link, a sign-in, a secret) it names the outcome and leaves the how to the environment (decision record 0011).
- Where a person's agent supports a vendor's bundle of skills and connections, the concierge offers it as well (spec 7.2; D4).

Requirements covered: FR-CONC-001, FR-CONC-007. Phase: 1.

## Capabilities

### New Capabilities

- `concierge`: how a step only a person can do is asked for, and how it is checked.

### Modified Capabilities

- None.

## Impact

- `skills/plumb-concierge/` (`SKILL.md` and a reference file for the voice rules with examples), and its copy in `templates/default/.agents/skills/`.
- Guides affected: `skills/AGENTS.md` (the first skills exist; how a skill is copied to the template) and `templates/AGENTS.md` (layout).

## Out of scope

- Secrets and the chat-paste fallback (FR-CONC-002, FR-CONC-003): `add-secret-capture`.
- Limits, billing errors and a paused project (FR-CONC-005, FR-CONC-006): `add-error-catalogue`.
- Connecting a service from a library entry (FR-CONC-004): `add-library-foundation`.
- The payloads themselves and their links: each set-up change writes its own.
- The one-time lessons about the process (FR-FLOW-013): `add-workflow-layer`. The concierge keeps to the same voice.

## Needs from the owner

- Nothing to write it. Trying it against real sign-up pages needs the owner, who does the sign-ups.

## Open questions

- D4 (pinned pieces or vendors' bundles): answered, both; the bundle is offered, never required.
- D6 (skill prefix): answered, `plumb-`.
- D2 (how secrets are captured): answered; not this change.

## Needs

- Needs: `add-doctor`.
- Unblocks: `add-agent-runs`, `add-error-catalogue`, `add-library-foundation`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
