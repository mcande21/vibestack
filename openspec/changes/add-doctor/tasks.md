# Tasks

## 0. Rulings of 7 December 2026

The owner ruled on the first wave of research (`docs/build/decisions.md`). Build each of these with the group it belongs to.

- [ ] 0.1 Compare the second skills folder with the lock file as well (D34).
- [ ] 0.2 Mention once, as a note and not a fault, when the Superpowers plugin is on beside the pinned copies (D35).

## 1. The frame

- [ ] 1.1 Read `packages/plumbwell/AGENTS.md` and `skills/AGENTS.md`.
- [ ] 1.2 `src/doctor/registry.ts`: the `Check` type and the list.
- [ ] 1.3 A pure function that orders checks by `needs`, marks `waiting` and `skipped`, and picks the single next step.
- [ ] 1.4 A pure function from the ordered results to the top status, the exit code and the document.
- [ ] 1.5 `plumbwell doctor` with `--quick` and `--only`, added to the command registry as one line.
- [ ] 1.6 Unit tests for 1.3 and 1.4: order, a circle refused, waiting, skipped, one next step, each exit code, an unknown id.

## 2. State files

- [ ] 2.1 One module that reads and writes `.plumbwell/project.json` and `.plumbwell/local.json`, checks their shape, and treats a missing or broken file as empty.
- [ ] 2.2 Unit tests: a broken file, an unknown key, and that no check takes its status from the cache.

## 3. The first checks

- [ ] 3.1 Machine: Node version, Git installed, package manager, inside a Plumbwell project. Each a pure decision over values the edge reads.
- [ ] 3.2 Safety: `.env*` ignored by Git; no setting named as a secret under a `NEXT_PUBLIC_` name.
- [ ] 3.3 Unit tests for each check's decision and its plain sentence.

## 4. The skill

- [ ] 4.1 Write `skills/plumb-status/SKILL.md`: when to use it in the person's words, run `plumbwell doctor --json`, show the checklist and the one next step, what to say when doctor fails. No list of checks in the skill, and no agent named.

## 5. Finish

- [ ] 5.1 Update `packages/plumbwell/AGENTS.md` and `skills/AGENTS.md`, and run `pnpm guides:check`.
- [ ] 5.2 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
