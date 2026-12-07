# Tasks

## 0. Rulings of 7 December 2026

The owner ruled on the first wave of research (`docs/build/decisions.md`). Build each of these with the group it belongs to.

- [ ] 0.1 In a cloud agent, deploy from inside the repository the session was opened on (D22).
- [ ] 0.2 Where the host is blocked, say so in one sentence, give the one step that allows it, and go on: the deploy is never a gate (D32).

## 1. Prepare

- [ ] 1.1 Read the findings of `spike-cloud-agents` (`docs/research/cloud-agents.md`) on the temporary deploy and correct this proposal and its spec where they differ. If it works in no supported cloud agent, stop and ask the owner.
- [ ] 1.2 Check the temporary deploy against Vercel's current documentation: the flag, what it prints, how long the address lives, where it is unavailable. Add the fact to the product specification's section 15 with the date.
- [ ] 1.3 Write `design.md`: the command or flag, the JSON shape, the failure codes, where the claim link is kept, the pinned version of the tool.

## 2. The step

- [ ] 2.1 A pure function that decides whether a temporary deploy can be tried here (not in continuous integration, not already linked) and gives the plain sentence when it cannot.
- [ ] 2.2 A pure function that reads the tool's output into the address and the claim link, checked for shape, failing closed when either is missing.
- [ ] 2.3 Run the deploy through the one module that runs other programs, with a time limit.
- [ ] 2.4 Keep the claim link in per-machine state that Git ignores, and pass everything printed through the function that hides secrets, with the claim link added to what it hides.
- [ ] 2.5 The result: the address and the "temporary" sentence on success; the skipped sentence otherwise. Either way the journey continues.
- [ ] 2.6 Unit tests for 2.1, 2.2 and the messages, and that the claim link is in no printed form. Build any link-shaped value from parts at run time.

## 3. Finish

- [ ] 3.1 Run it by hand on a scaffolded app and open the address. Report how long it took.
- [ ] 3.2 Update `packages/create-plumbwell/AGENTS.md` and run `pnpm guides:check`.
- [ ] 3.3 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
