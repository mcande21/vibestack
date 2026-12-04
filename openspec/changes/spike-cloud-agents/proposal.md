# Proposal: Find out what each cloud agent allows

Tracked in: [mcande21/vibestack#1](https://github.com/mcande21/vibestack/issues/1)

## Why

We bet that most people start in a cloud agent, with no terminal of their own (spec 9.2; owner's decision, 4 December 2026). Set-up, secrets, the temporary deploy and the release path are all designed around what those environments allow, and none of it has been tried. If a cloud agent cannot do one of these steps, five changes are built on a wrong guess. This is the first spike for that reason (spec 12.4).

## What Changes

Research only. Nothing here ships.

- Answer the questions below and write the findings to `docs/research/cloud-agents.md`, conclusion first, each fact with where it was checked and on what date.
- Recommend one option where there is a choice, with what it costs and what it rules out.
- Put anything the owner must choose in `docs/build/open-questions.md` with the default the build uses meanwhile.
- Correct the product specification's section 15 (sources) and any change in `openspec/changes/` that the findings prove wrong.

### Questions to answer

1. Can the GitHub, Supabase and Vercel command-line tools and MCP servers sign in by a link the person opens elsewhere, with no browser on the agent's machine? What does each print, and how long does the link live?
2. Where does each environment keep a secret, how is one placed by the person, and how does a command read it? Does it survive into the next session?
3. Which network hosts must be allowed for scaffolding, installing, set-up and deploying? Write the list `doctor` will check.
4. Does the account-less temporary deploy work from each environment, and how long does it take?
5. Can the agent push a branch, open a pull request and merge it? What does the person have to grant first?
6. How does each environment show a running app to the person (its web preview), and what does a command need to do so that it works?
7. On macOS, Windows and Linux with a local agent: which sign-ins complete when the command is started by an agent and not a person's shell (browser opening, device codes, callback ports)?
8. What can `create-plumbwell --assess` read to tell a cloud agent from a local machine, without naming any one agent in shipped text (decision record 0011)?

Requirements covered: none. Source: Spec 9.2; spec 12.4, spikes 1 and 4. Phase: 1.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- None.

## Impact

- `docs/research/cloud-agents.md`, and rows in `docs/build/open-questions.md`.
- Feeds: `add-assessment`, `add-temporary-deploy`, `add-secret-capture`, `add-setup-flow`.
- Guides affected: None.

## Out of scope

- Building anything. The changes this feeds do the building.
- Agents beyond the ones the product specification supports (spec 9.1).
- Working around a human check, or creating an account for anyone. Where a step needs a person, the finding is that it needs a person.

## Needs from the owner

- A session in each supported cloud agent, and throwaway GitHub, Supabase and Vercel accounts to sign in to. The owner does the sign-ins; the agent never creates an account.

## Open questions

- None of the rows in `docs/build/open-questions.md` affects this change. It may add rows.

## Needs

- Needs: Nothing.
- Unblocks: `add-assessment`, `add-temporary-deploy`, `add-secret-capture`, `add-setup-flow`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
