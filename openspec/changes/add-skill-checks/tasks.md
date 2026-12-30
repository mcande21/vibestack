# Tasks

Decision record 0012 is accepted (D49).

## 1. Prepare

- [x] 1.1 Read `docs/research/testing-architecture.md`, `docs/research/testing-agent-runs.md` section 6, this design, and the guides of `skills`, `library`, `plugins` and `scripts`.
- [x] 1.2 Read the Agent Skills standard's current page on the format, and note the date and any rule that differs from this design.

## 2. The rules, in `scripts/skills/rules.mjs`

- [x] 2.1 The header and the length. Unit tests.
- [x] 2.2 What a skill names: paths inside it, `plumbwell` commands and flags read from the registry as text, other skills. Unit tests.
- [x] 2.3 The routing table and the skills agree; copies equal their source. Unit tests.
- [x] 2.4 The house rules: no agent's name or feature word without the marker, no header field only one agent reads, no key-shaped text (values in tests built from parts at run time). `scripts/skills/agent-words.json`. Unit tests.
- [x] 2.5 The two warnings. Unit tests.

## 3. The check

- [x] 3.1 `scripts/skills/check.mjs` and the script `skills:check`; add it to `check` in the root `package.json` and to continuous integration.
- [x] 3.2 Run it on the skills that exist; fix what it finds in them, or record why a finding is wrong and correct the rule. It found that no skill had been copied into the template; they are now. Three descriptions are over 300 characters, which is a warning.
- [x] 3.3 Measure `pnpm check` before and after and report both times.

## 4. Finish

- [x] 4.1 Update "Testing here" in `skills/AGENTS.md`, `library/AGENTS.md` and `plugins/AGENTS.md`, the layout in `scripts/AGENTS.md` and the root guide's commands table; run `pnpm guides:check`.
- [x] 4.2 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened. Run on Linux on 30 December 2026: `pnpm check`, `pnpm test:commands` and `pnpm template:check` all passed.
