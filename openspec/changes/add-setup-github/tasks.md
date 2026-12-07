# Tasks

## 0. Rulings of 7 December 2026

The owner ruled on the first wave of research (`docs/build/decisions.md`). Build each of these with the group it belongs to.

- [ ] 0.1 In a cloud agent the repository exists before the scaffold, so this step checks it and the agent's access and does not create one (D22).
- [ ] 0.2 Find a repository owned by a GitHub organisation here, before anything is created on Vercel, and say the one thing to do (D31).

## 1. Design

- [ ] 1.1 Read the findings of `spike-cloud-agents` on GitHub: sign-in by link, how a cloud agent is given a repository, what it may push and merge.
- [ ] 1.2 Check the GitHub tool's commands and flags against its current documentation, and add them to the product specification's section 15 with the date.
- [ ] 1.3 Write `design.md`: the step ids, the keys under `github` in `.plumbwell/project.json`, the payload of each stop, the interface of the GitHub module.

## 2. Build

- [ ] 2.1 The GitHub module: one small interface for "signed in?", "repository exists?", "can push?", "create", "push", so that it can be stood in for in a test.
- [ ] 2.2 The step "GitHub account and sign-in": satisfied, or a payload with the link.
- [ ] 2.3 The step "repository": use the one the app is in, or plan and create a private one; a taken name asks for another.
- [ ] 2.4 The step "the agent's access": checked, with the one action that grants it.
- [ ] 2.5 The step "first push": never forced; a remote with other work is a plain failure.
- [ ] 2.6 Write the repository's non-secret identity to `.plumbwell/project.json`.
- [ ] 2.7 Add the steps to the registry, sharing their "done" checks with `doctor`.

## 3. Unit tests

- [ ] 3.1 Each step's decision from the module's answers: satisfied, planned, payload or failure.
- [ ] 3.2 The payloads: one action each, a link, `then` and `verify` present.
- [ ] 3.3 The wording names no one agent's feature.

## 4. Finish

- [ ] 4.1 Walk the steps once with the owner's throwaway account, from a cloud agent and from a local machine, and note in `design.md` what was run where.
- [ ] 4.2 Update `packages/plumbwell/AGENTS.md`, and run `pnpm guides:check`.
- [ ] 4.3 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
