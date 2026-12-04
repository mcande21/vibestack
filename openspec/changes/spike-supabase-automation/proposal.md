# Proposal: Find out what Supabase set-up can be done with no Docker and no dashboard

Tracked in: [mcande21/vibestack#3](https://github.com/mcande21/vibestack/issues/3)

## Why

The owner ruled that nothing may rely on Docker, because it is hard to run in agents' cloud environments, and that the database commands use Supabase's own flag for a remote project (owner's decision, 4 December 2026). Whether every command we need honours that flag is not yet tried. Set-up also assumes steps can be done with no dashboard (spec 8.1). Four spikes cover this (spec 12.4, spikes 3, 5, 7 and 10).

## What Changes

Research only. Nothing here ships.

- Answer the questions below and write the findings to `docs/research/supabase-automation.md`, conclusion first, each fact with where it was checked and on what date.
- Recommend one option where there is a choice, with what it costs and what it rules out.
- Put anything the owner must choose in `docs/build/open-questions.md` with the default the build uses meanwhile.
- Correct the product specification's section 15 (sources) and any change in `openspec/changes/` that the findings prove wrong.

### Questions to answer

1. Do `supabase db push`, `db advisors`, `gen types` and `test db` run against a remote project on a machine with no Docker installed at all? Record the exact commands and the version of the tool.
2. If `test db` needs Docker, what runs the access-rule tests instead: SQL sent through the Management API, a test run as each role through the app's own client, or something else?
3. Can the sign-in addresses (site address and redirect addresses) be set from the command line or the Management API, for the staging and production addresses?
4. Can two projects be created from the command line with no prompt, and how long does each take to become ready? What does the free plan say when both projects are already used?
5. Where should the generated database password live, given decision record 0011, and is it needed at all when every command uses a signed-in session?
6. Can the Vercel Marketplace create a Supabase project entirely from the command line (spec 8.2)? This stays the alternative path; say whether it is worth keeping.
7. How is a development database emptied and brought back to the starter schema quickly? The testing research needs this answer too.

Requirements covered: none. Source: Spec 8.1, 8.2; spec 12.4, spikes 3, 5, 7 and 10. Phase: 1.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- None.

## Impact

- `docs/research/supabase-automation.md`, and rows in `docs/build/open-questions.md`.
- Feeds: `add-auth-and-starter-schema`, `add-checks`, `add-setup-supabase`, `research-test-app-loop`.
- Guides affected: None.

## Out of scope

- Building anything. The changes this feeds do the building.
- Working around a human check, or creating an account for anyone. Where a step needs a person, the finding is that it needs a person.

## Needs from the owner

- A Supabase account with both free projects unused, or a throwaway organisation.

## Open questions

- None of the rows in `docs/build/open-questions.md` affects this change. It may add rows.

## From wave 0 research

Findings of 4 December 2026 to design to. `docs/research/wave-0-findings.md` has the whole list; nothing here changes a requirement.

- `research-test-app-loop` tried the commands against a database address with the same result; only the hosted road remains to confirm. Try `supabase issues` beside `db advisors`.

## Needs

- Needs: Nothing.
- Unblocks: `add-auth-and-starter-schema`, `add-checks`, `add-setup-supabase`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
