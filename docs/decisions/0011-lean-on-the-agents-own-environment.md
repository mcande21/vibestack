# 0011. What an agent's environment already manages, Plumbwell does not rebuild

Date: 2026-12-04
Status: accepted
Decided by: owner

## Context

Every agent a person might use now comes with an environment of its own: a place to keep secrets, rules for which network hosts it may reach, permission prompts, connections to outside services, a way to run something when a session starts, access to the person's GitHub. These differ from agent to agent and change often. Plumbwell is designed for cloud agents first (see `docs/build/decisions.md`), where the person has no terminal and the agent's environment is the only place such things can live.

The first drafts had Plumbwell do several of these jobs itself, above all capturing and storing secrets.

## Decision

Where an agent's environment already manages something, Plumbwell relies on it and does not build a second version. Plumbwell's part is to say exactly what is needed, tell the agent or the person the one step that provides it, and check that it is there.

| The agent's environment manages | Plumbwell's part |
|---|---|
| Secrets the agent needs to do its work (tokens for the Supabase, Vercel and GitHub tools; keys for outside services) | Names each one, says what it is for, and `doctor` checks it is present and has the right shape, without ever reading it out |
| Which network hosts may be reached | Publishes the list it needs; `doctor` names any that are blocked |
| Permission prompts and what the agent may run unasked | Suggests settings where the agent has a file for them; never depends on them |
| Connections to outside services (MCP sign-ins, connectors) | Ships the configuration; the agent runs the sign-in |
| What runs when a session starts | Asks for one command, `plumbwell doctor`, by a hook where there is one and by a line in `AGENTS.md` everywhere |
| Access to the person's GitHub, and opening and merging pull requests | Uses whatever the agent has; set-up checks it works |
| Showing the person the running app (a web preview, a forwarded port, a built-in browser) | Starts the app and says it wants the person to see it; the agent shows it its own way. The deployed preview and staging addresses are the fallback everywhere |
| Memory, sub-agents, a browser | Uses them when present; nothing requires them |

What Plumbwell still owns, because it is not the agent's environment: the settings of the running app (in Vercel, and for the two Supabase projects), the checks and their messages, and everything in the repository.

## Alternatives

- **Plumbwell's own secret store and prompts everywhere.** One behaviour in every agent, but it cannot work where the person has no terminal, and it competes with a safer place the agent already has.
- **A separate integration written for each agent.** Fits each one closely, and breaks every time one changes.

## What follows

- **What Plumbwell ships is vague about the how, on purpose.** A skill or a guide names the outcome and tells the agent to use its environment's own way: "keep this where your environment keeps secrets", "show the person the running app the way your environment shows a web preview". It does not name one agent's feature, button or file. Said like that, each agent reaches for its native feature, and the same sentence is true in all of them. A per-agent how-to list would be out of date in a month and would favour the agents we happened to write up.
- The exception is a step only the person can do in a screen the agent cannot see. Then the agent explains its own environment to the person; Plumbwell's text still does not.
- `doctor` is where a missing piece is found, in plain words with the one step to fix it.
- `plumbwell secret set` is no longer the main road. It remains for a local machine with no better place, and for writing a value to the running app's settings.
- This narrows decision record 0010: the hidden terminal prompt is the local fallback, not the first choice.
- A rule is still never enforced only by one agent's feature (decision record 0001). Relying on an environment for convenience is different from relying on it for safety.

## Revisit when

Agents' environments diverge so far that "say what is needed and check" stops being enough, or a published standard for handing a secret to an agent appears.
