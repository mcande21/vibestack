# Proposal: plumbwell setup: the frame

Tracked in: [mcande21/vibestack#32](https://github.com/mcande21/vibestack/issues/32)

## Why

Set-up is twelve steps across three services, and most of them stop for a person: an account, a sign-in, a click (spec 8.1). A person will close the session halfway, come back on another machine or in another agent, and expect it to carry on (spec 4.1). Most people will also be in a cloud agent, with no terminal of their own and no browser on the agent's machine (spec 9.2). If each service's step invents its own way to stop, resume and ask, set-up cannot be resumed and the concierge cannot render one payload. The frame has to exist before the GitHub, Supabase and Vercel steps are written.

## What Changes

- `plumbwell setup`: a sequence of steps that runs end to end and resumes after an interruption. Each step first checks whether it is already done, so the command can be run again safely (FR-SCAF-004; spec 8.1).
- A registry of steps, one line each. This change ships the frame and no service step; `add-setup-github`, `add-setup-supabase`, `add-setup-vercel` and `add-service-connections` each add theirs (conventions, section 3).
- A step that needs a person stops with the human-action payload: one action, the link, the command to run afterwards and the command that checks it (spec 5.2).
- A step that changes something outside the machine is listed in a plan first, and nothing is changed without `--yes` (conventions, section 4).
- Only non-secret identity is committed, in `.plumbwell/project.json`; the resume point is a per-machine cache in `.plumbwell/local.json`; whether a step is done is always checked, never read from a file (spec 5.3; decision record 0004).
- Every step has a form that works from a cloud agent: a sign-in by a link the person opens on their own device, and secrets through the agent's own secret settings. The person is never asked to type into a terminal there (FR-SCAF-014; spec 9.2; decision record 0011).

Requirements covered: FR-SCAF-004, FR-SCAF-014. Phase: 1.

Design waits on: `spike-cloud-agents` for how a cloud agent is recognised and which sign-ins work by link. The frame itself is known and is in `design.md`.

## Capabilities

### New Capabilities

- `setup-flow`: how `plumbwell setup` runs its steps, stops for a person, resumes and records what it made.

### Modified Capabilities

- None.

## Impact

- `packages/plumbwell`: the `setup` command, the step registry, the two state files' shapes.
- Guides affected: `packages/plumbwell/AGENTS.md` (layout, the step registry, what a step must do).

## Out of scope

- Every service step: `add-setup-github`, `add-setup-supabase`, `add-setup-vercel`, `add-service-connections`.
- The look questions that write `DESIGN.md` (`add-design-file`) and the temporary deploy (`add-temporary-deploy`).
- The wording a person hears. The concierge renders the payload (`add-concierge`).
- Storing a secret (`add-secret-capture`).

## Needs from the owner

- Nothing for the frame. The cloud form is tried in the spike with the owner's sessions.

## Open questions

- D1 (Supabase directly or through the Marketplace): answered, directly. The frame does not care.
- D2 (how secrets are captured): answered, then narrowed by decision record 0011: the agent's own environment first, the hidden prompt as the local fallback.
- D13 (how a person starts): answered, a line pasted into any agent. Set-up must therefore run with no terminal to prompt in.
- D22: answered 7 Dec 2026 (from wave 0 research). In a cloud agent the repository comes before the scaffold and the temporary deploy; the local order is unchanged.
- D23 and D24: answered 7 Dec 2026 (from wave 0 research). D23: a token kept where the agent's environment keeps secrets; a plain variable only where there is nothing better, said plainly, narrowest token, with a reminder to remove it. D24: a road that needs only web traffic (the agent's own connection to Supabase, or continuous integration); to be confirmed by a trial against a hosted project.

## From wave 0 research

Findings of 4 December 2026 to design to. `docs/research/wave-0-findings.md` has the whole list; nothing here changes a requirement.

- Supabase sign-in with no terminal is a token, not a link; GitHub and Vercel use a device code (`docs/research/cloud-agents.md`, question 1).
- Every prompt sits behind the check for a terminal: a prompt reached with input closed ends the process with exit code 13 and no output, and the frame must turn "ended without a result" into exit 1 with a result (`docs/research/testing-command-loop.md`).
- A step that changes a hosted database from an agent passes the tool's own `--yes` only after the person's yes (`docs/research/supabase-automation.md`).

## Needs

- Needs: `add-doctor`, `spike-cloud-agents`.
- Unblocks: `add-test-sandbox`, `add-setup-github`, `add-setup-supabase`, `add-service-connections`, `add-error-catalogue`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
