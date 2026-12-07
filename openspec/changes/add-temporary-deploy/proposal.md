# Proposal: A live address before any sign-up

Tracked in: [mcande21/vibestack#17](https://github.com/mcande21/vibestack/issues/17)

## Why

The chores of set-up (three accounts, two databases) come before a person has seen anything work, and that is where people give up. The owner ruled "reward first": the person sees their own app on the internet in the first five minutes, before being asked to create anything (spec 4.1, step 5; D5, answered 4 December 2026). Vercel supports a deployment with no login, which expires unless claimed (spec 9.2).

## What Changes

- Straight after scaffolding, the app is put at a temporary address that needs no account, and the address is given to the person (FR-SCAF-010; spec 4.1, 9.2).
- The link that claims the deployment is a credential: it is never printed where it could be shared, and is kept only where the specification says per-machine state goes (spec 9.2, 5.3).
- Where a temporary deploy cannot be made (continuous integration, a folder already linked, a blocked network, a cloud agent that does not allow it), the command says so in one sentence and the journey goes on to set-up. It is a reward, never a gate.
- The message says that the address is temporary.

Requirements covered: FR-SCAF-010. Phase: 1.

Design waits on: `spike-cloud-agents`, which finds whether the temporary deploy works from each cloud agent, how long it takes and which hosts it needs. No `design.md` is written until it reports.

## Capabilities

### New Capabilities

- `temporary-deploy`: the person's app live at an address before any account exists.

### Modified Capabilities

- None.

## Impact

- `packages/create-plumbwell`: a step after scaffolding, and the pinned version of the Vercel command-line tool it calls.
- Guides affected: `packages/create-plumbwell/AGENTS.md` (layout; the Vercel tool as a pinned thing it calls).

## Out of scope

- Claiming the deployment into the person's Vercel account, and the real project (`add-setup-vercel`).
- The page the person sees there. It must look intentional with no database (spec 9.2); that is `add-template-app`.
- The questions about the look that come before it in the journey (`add-design-file`).

## Needs from the owner

- Nothing beyond what `spike-cloud-agents` asks for.

## Open questions

- D5 (a live address before any account): answered, yes, in the first phase.
- D32: answered 7 Dec 2026 (from wave 0 research). The temporary deploy is kept as the reward and is never a gate.
- D22: answered 7 Dec 2026 (from wave 0 research). In a cloud agent the repository comes before the scaffold and the temporary deploy; the local order is unchanged.

## From wave 0 research

Findings of 4 December 2026 to design to. `docs/research/wave-0-findings.md` has the whole list; nothing here changes a requirement.

- The project is built on the agent's machine; an agent that sets a continuous-integration variable changes how the tool behaves; under default network rules the host must be allowed first. Never store or repeat the claim link (`docs/research/cloud-agents.md`, question 4).

## Needs

- Needs: `add-scaffold-command`, `spike-cloud-agents`.
- Unblocks: `verify-phase-1`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
