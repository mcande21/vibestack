# Tasks

Forty-seven rule files are more than one session's work. Groups 1 and 2 are one session and one pull request; groups 3 and 4 are a second, and group 5 closes it. If the owner prefers, split this change in two at that line and add the second to `docs/build/roadmap.json`.

## 1. The directory and the format

- [ ] 1.1 Create `conventions` with its guide (`AGENTS.md`, seven sections, and `CLAUDE.md`), add it to the fixed list in `scripts/guides/rules.mjs` and to the root guide's table.
- [ ] 1.2 Write the format into the guide: the fields, the tiers, the body's four parts, and one worked rule file (`data-rls-on-every-table`).

## 2. The validation

- [ ] 2.1 `scripts/conventions/rules.mjs`: read front matter; check fields, ids and prefixes, tier and scope, check and fix, the dated source, the limit of 25.
- [ ] 2.2 `scripts/conventions/check.mjs`: read `conventions/base` and print one line per problem.
- [ ] 2.3 Unit tests for every rule in 2.1, beside the script.
- [ ] 2.4 Add `conventions:check` to `package.json` and to `pnpm check`; confirm `pnpm check` is still well under a minute.

## 3. The always-read rules

- [ ] 3.1 Write the five `work-` rules and the two `struct-` rules.
- [ ] 3.2 Write the four `bff-` rules and the two `change-` rules, to decision record 0007 and the two accepted exceptions.
- [ ] 3.3 Write the four `data-` rules and the two `secret-` rules. Build any key-shaped example from words, never a real shape the secret scan would catch.
- [ ] 3.4 Write `err-plain-to-people`, `err-expected-as-values`, `dep-exact-and-needed` and `docs-check-before-relying`.

## 4. The directory rules

- [ ] 4.1 Write the eleven rules whose scope is `supabase`. Check each against Supabase's current documentation and set `checked`.
- [ ] 4.2 Write the `auth-` and `key-` rules and the two remaining `change-` rules, checked against current Next.js and Supabase documentation.
- [ ] 4.3 Write the three `ui-` rules and the two `env-` rules.
- [ ] 4.4 Add each outside fact relied on to the product specification's section 15, with the date.

## 5. Finish

- [ ] 5.1 Check that every area in the product specification's section 7.6 has a rule, and that the counts are 23 and 24.
- [ ] 5.2 Update `scripts/AGENTS.md` and the root guide's "State of the repository", and run `pnpm guides:check`.
- [ ] 5.3 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
