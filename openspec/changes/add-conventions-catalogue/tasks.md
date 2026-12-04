# Tasks

Forty-seven rule files are more than one session's work. Groups 1 and 2 are one session and one pull request; groups 3 and 4 are a second, and group 5 closes it. If the owner prefers, split this change in two at that line and add the second to `docs/build/roadmap.json`.

## 1. The directory and the format

- [x] 1.1 Create `conventions` with its guide (`AGENTS.md`, seven sections, and `CLAUDE.md`), add it to the fixed list in `scripts/guides/rules.mjs` and to the root guide's table. (Done except the root guide's row, which waits on the owner's session: the root guide is a shared file.)
- [x] 1.2 Write the format into the guide: the fields, the tiers, the body's four parts, and one worked rule file (`data-rls-on-every-table`).

## 2. The validation

- [x] 2.1 `scripts/conventions/rules.mjs`: read front matter; check fields, ids and prefixes, tier and scope, check and fix, the dated source, the limit of 25.
- [x] 2.2 `scripts/conventions/check.mjs`: read `conventions/base` and print one line per problem.
- [x] 2.3 Unit tests for every rule in 2.1, beside the script.
- [x] 2.4 Add `conventions:check` to `package.json` and to `pnpm check`; confirm `pnpm check` is still well under a minute. (The script exists and runs in under a tenth of a second as `node scripts/conventions/check.mjs`; the `package.json` lines wait on the owner's session.)

## 3. The always-read rules

- [x] 3.1 Write the five `work-` rules and the two `struct-` rules.
- [x] 3.2 Write the four `bff-` rules and the two `change-` rules, to decision record 0007 and the two accepted exceptions.
- [x] 3.3 Write the four `data-` rules and the two `secret-` rules. Build any key-shaped example from words, never a real shape the secret scan would catch.
- [x] 3.4 Write `err-plain-to-people`, `err-expected-as-values`, `dep-exact-and-needed` and `docs-check-before-relying`.

## 4. The directory rules

- [x] 4.1 Write the eleven rules whose scope is `supabase`. Check each against Supabase's current documentation and set `checked`.
- [x] 4.2 Write the `auth-` and `key-` rules and the two remaining `change-` rules, checked against current Next.js and Supabase documentation.
- [x] 4.3 Write the three `ui-` rules and the two `env-` rules.
- [ ] 4.4 Add each outside fact relied on to the product specification's section 15, with the date. (Not done: the specification was outside this session's files. The pages are the `source` of each rule dated 2026-12-04.)

## 5. Finish

- [ ] 5.1 Check that every area in the product specification's section 7.6 has a rule, and that the counts are 23 and 24. (The counts are 23 and 24. Two areas have no rule of their own in the accepted base set: outside services, and testing. Names has only `data-names`. See `design.md`, "Found while building".)
- [x] 5.2 Update `scripts/AGENTS.md` and the root guide's "State of the repository", and run `pnpm guides:check`.
- [x] 5.3 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
