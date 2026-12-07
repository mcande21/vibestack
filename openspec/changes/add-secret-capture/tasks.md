# Tasks

## 0. Rulings of 7 December 2026

The owner ruled on the first wave of research (`docs/build/decisions.md`). Build each of these with the group it belongs to.

- [ ] 0.1 Name the Supabase token as a secret the agent's environment keeps; where only a plain variable exists, say so plainly and remind the person to remove it after set-up (D23).

## 1. Prepare

- [ ] 1.1 Read the findings of `spike-cloud-agents` (`docs/research/cloud-agents.md`) on how a secret is placed and read, and correct this proposal and its spec where they differ.
- [ ] 1.2 Check the shapes of Supabase's publishable, secret and legacy keys against its current documentation, and add the fact to the product specification's section 15 with the date.
- [ ] 1.3 Write `design.md`: the registry's shape, the command's flags and results, the failure codes, the local settings file's path, how a pasted key reaches the command without appearing in a process list or a log, and where each fact was checked.
- [ ] 1.4 Read `packages/plumbwell/AGENTS.md` and `skills/AGENTS.md`.

## 2. Naming and checking

- [ ] 2.1 The registry of secrets, one line each: name, what it is for, where to get it, the shape check. Start with the settings in the product specification, section 8.3.
- [ ] 2.2 Pure shape checks that return which kind of value was found, with a specific message for each common mistake.
- [ ] 2.3 A pure function from the registry and the names present to the result: present and well formed, wrong kind, or missing with its human-action payload.
- [ ] 2.4 Add the presence-and-shape check to `doctor`'s registry as one line, if `add-doctor` is merged; otherwise leave a note in its change.
- [ ] 2.5 Unit tests for 2.2 and 2.3. Build every key-shaped value from parts at run time; check that no message contains a value.

## 3. The hidden prompt

- [ ] 3.1 `plumbwell secret set <NAME>`: hidden input, the shape check, the write to the local settings file, the masked confirmation. One line in the command registry.
- [ ] 3.2 Refuse with no terminal, an unknown name, a value given as an argument, and a settings file Git would track.
- [ ] 3.3 Unit tests: each refusal, the masked form, and the decision of where the value is written.

## 4. The wording

- [ ] 4.1 Write the reference file under `skills` with the fixed wording for a missing secret and for a pasted key. It names outcomes only and no agent.

## 5. Finish

- [ ] 5.1 Update `packages/plumbwell/AGENTS.md` and `skills/AGENTS.md`, and run `pnpm guides:check`.
- [ ] 5.2 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
