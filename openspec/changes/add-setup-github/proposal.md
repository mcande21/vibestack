# Proposal: Set-up: GitHub

Tracked in: [mcande21/vibestack#33](https://github.com/mcande21/vibestack/issues/33)

## Why

GitHub is required: it is the copy of the code that is not on one machine, where the checks run, and what Vercel builds from. The owner ruled that set-up does not just demand it but walks the person through all of it (owner's decision, 4 December 2026; spec 8.1, step 1). The people Plumbwell is for may never have used GitHub. Without this step there are no pull requests, no previews and no staging, and the rest of set-up has nothing to connect to.

## What Changes

- The first steps of `plumbwell setup`, added to its registry (FR-SCAF-009; spec 4.1, step 6; spec 8.1, step 1):
  - **An account.** If the person has none, set-up gives the link and says what they will see. It never creates the account.
  - **A repository** for the app, private unless the person says otherwise, after the plan is shown and `--yes` is given. If the agent was opened in a suitable empty repository, that one is used.
  - **The agent's access** to the repository, so that it can push a branch and open and merge a pull request.
  - **The first push.**
- The non-secret identity of the repository is written to `.plumbwell/project.json`.
- The `doctor` checks "GitHub reachable" and "the repository connected" are what these steps use to tell whether they are done (spec 5.4).

Requirements covered: FR-SCAF-009. Phase: 1.

Design waits on: `spike-cloud-agents` (how the agent gets access to a repository in each cloud environment, and whether the GitHub tool signs in by link).

## Capabilities

### New Capabilities

- `setup-github`: the steps of set-up that give an app a GitHub repository the agent can work in.

### Modified Capabilities

- None.

## Impact

- `packages/plumbwell`: the GitHub steps and the one module that calls GitHub.
- Guides affected: `packages/plumbwell/AGENTS.md` (the new steps; the module that talks to GitHub).

## Out of scope

- Vercel's connection to the repository, which gives every change a preview. FR-SCAF-009 names it; it is built as a Vercel step in `add-setup-vercel` and this change's requirement points there.
- The continuous-integration file (`add-check-runners`) and merging (`add-ship-and-undo`).
- What the concierge says (`add-concierge`).

## Needs from the owner

- A throwaway GitHub account to try the walk from no repository.

## Open questions

- None of the rows in `docs/build/open-questions.md` is open for this change. The owner's ruling of 4 December 2026 that GitHub is required stands.
- D22: answered 7 Dec 2026 (from wave 0 research). In a cloud agent the repository comes before the scaffold and the temporary deploy; the local order is unchanged.
- D31: answered 7 Dec 2026 (from wave 0 research). Set-up finds an organisation-owned repository before creating anything on Vercel; whether an agent-authored commit deploys is the first thing tried with a real account; the first-release checklist points to Vercel's terms.

## From wave 0 research

Findings of 4 December 2026 to design to. `docs/research/wave-0-findings.md` has the whole list; nothing here changes a requirement.

- In a cloud agent the repository is made by the person before the session; the agent cannot create one. Pull requests go through the agent's own road or the REST interface, since the GitHub tool's pull-request commands fail by design in at least one cloud environment (`docs/research/cloud-agents.md`, question 5).
- Vercel's free plan cannot connect a repository owned by a GitHub organisation, so this step warns before a repository is made under one (`docs/research/testing-cloud-sandbox.md`).

## Needs

- Needs: `add-setup-flow`.
- Unblocks: `add-setup-vercel`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
