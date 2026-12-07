# Proposal: Secrets: named, checked, never read out

Tracked in: [mcande21/vibestack#19](https://github.com/mcande21/vibestack/issues/19)

## Why

A person building with an agent will paste a key into chat, which sends it to the model provider and leaves it in the transcript (spec 6.3; decision record 0010). The agent's own environment is the right keeper of the secrets it works with, and Plumbwell embraces that: it says which secret is needed and what for, and checks that it is there and well formed without reading it out (decision record 0011). Where a local machine has no better place there is a hidden prompt, and where a person pastes anyway the agent knows exactly what to do.

## What Changes

- A registry of the secrets an app needs: each with its name, what it is for in plain words, where the person gets it, and the shape a right value has (FR-CONC-002; spec 6.3, 8.3).
- A check that each needed secret is present and well formed, which never prints the value. A wrong kind of key gets its own message: a live key where a test key was asked for, a publishable key where a secret belongs, a legacy Supabase key (FR-CONC-002).
- When a secret is missing the result says what it is for and tells the agent to keep it where its environment keeps secrets. The text names no agent and no agent's feature (decision record 0011).
- `plumbwell secret set <NAME>`: on a local machine with no better place, asks with hidden input, writes the value to the app's local settings file, and prints only a masked confirmation. With no terminal to prompt in it never waits (FR-CONC-002; decision record 0010).
- The chat-paste fallback, as fixed wording in the concierge's reference: the agent stores the key, never repeats it, and tells the person once that it is now in their chat history and how to replace it (FR-CONC-003).

Requirements covered: FR-CONC-002, FR-CONC-003. Phase: 1.

Design waits on: `spike-cloud-agents`, which finds how each environment places a secret and how a command reads it. No `design.md` is written until it reports.

## Capabilities

### New Capabilities

- `secrets`: naming the secrets an app needs, checking them without reading them out, and the two fallbacks for getting one in.

### Modified Capabilities

- None. It adds checks to the registry that `doctor` reads.

## Impact

- `packages/plumbwell`: the `secret set` command, the registry of secrets, the shape checks, and checks added to `doctor`'s registry if `add-doctor` is built (it is not a hard need).
- `skills`: a reference file with the fixed wording for a missing secret and for a pasted one, which `plumb-concierge` loads.
- Guides affected: `packages/plumbwell/AGENTS.md` (layout, the registry of secrets); `skills/AGENTS.md` if the layout of reference files is new.

## Out of scope

- Writing a secret to the app's settings on Vercel (`add-setup-vercel`).
- Connecting a new service and its key (`add-library-foundation`, FR-CONC-004).
- The secret scan of tracked files (`add-checks`).
- The concierge skill itself (`add-concierge`); this change supplies the wording it uses.

## Needs from the owner

- Nothing beyond what `spike-cloud-agents` asks for.

## Open questions

- D2 (how secrets are captured): answered, terminal prompt first and chat paste as a disclosed fallback; narrowed by decision record 0011 so that the agent's own environment comes before both.
- D23: answered 7 Dec 2026 (from wave 0 research). A token kept where the agent's environment keeps secrets; a plain variable only where there is nothing better, said plainly, narrowest token, with a reminder to remove it.

## From wave 0 research

Findings of 4 December 2026 to design to. `docs/research/wave-0-findings.md` has the whole list; nothing here changes a requirement.

- The presence check for a token is one signed-in request, not reading a variable: one agent's safest store cannot be read back (`docs/research/cloud-agents.md`, question 2).
- Ask the Supabase tool for JSON with `--output-format json`; only that form returns errors as JSON (`docs/research/testing-command-loop.md`).

## Needs

- Needs: `add-runtime-cli`, `spike-cloud-agents`, `add-doctor`.
- Unblocks: `add-library-foundation`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
