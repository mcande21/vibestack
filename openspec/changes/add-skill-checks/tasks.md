# Tasks

Do not start before the owner has accepted decision record 0012 (D49).

## 1. Prepare

- [ ] 1.1 Read `docs/research/testing-architecture.md`, `docs/research/testing-agent-runs.md` section 6, this design, and the guides of `skills`, `library`, `plugins` and `scripts`.
- [ ] 1.2 Read the Agent Skills standard's current page on the format, and note the date and any rule that differs from this design.

## 2. The rules, in `scripts/skills/rules.mjs`

- [ ] 2.1 The header and the length. Unit tests.
- [ ] 2.2 What a skill names: paths inside it, `plumbwell` commands and flags read from the registry as text, other skills. Unit tests.
- [ ] 2.3 The routing table and the skills agree; copies equal their source. Unit tests.
- [ ] 2.4 The house rules: no agent's name or feature word without the marker, no header field only one agent reads, no key-shaped text (values in tests built from parts at run time). `scripts/skills/agent-words.json`. Unit tests.
- [ ] 2.5 The two warnings. Unit tests.

## 3. The check

- [ ] 3.1 `scripts/skills/check.mjs` and the script `skills:check`; add it to `check` in the root `package.json` and to continuous integration.
- [ ] 3.2 Run it on the skills that exist; fix what it finds in them, or record why a finding is wrong and correct the rule.
- [ ] 3.3 Measure `pnpm check` before and after and report both times.

## 4. Finish

- [ ] 4.1 Update "Testing here" in `skills/AGENTS.md`, `library/AGENTS.md` and `plugins/AGENTS.md`, the layout in `scripts/AGENTS.md` and the root guide's commands table; run `pnpm guides:check`.
- [ ] 4.2 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
