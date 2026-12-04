# Proposal: Testing research: a fast loop for the template app

Tracked in: [mcande21/vibestack#7](https://github.com/mcande21/vibestack/issues/7)

## Why

The template is the product a person receives, and most of the first phase is built inside it. An agent working on it must be able to start it, see it and test it in seconds, in a cloud session as well as on a laptop, with no Docker (owner's decision, 4 December 2026). The template needs a database and signed-in people to show most of its pages, and how an agent gets those quickly is not designed. The owner asked for this research on 4 December 2026.

## What Changes

Research only. Nothing here ships and no test tool is added to the repository.

- Answer the questions below and write the findings to `docs/research/testing-app-loop.md`, conclusion first, each fact with where it was checked and on what date.
- Make a minimal Next.js app with one table in the scratch area and time each option. No trial code is committed.
- Recommend one option where there is a choice, with what it costs and what it rules out.
- Put anything the owner must choose in `docs/build/open-questions.md` with the default the build uses meanwhile.
- Correct the product specification's section 15 (sources) and any change in `openspec/changes/` that the findings prove wrong.

### Questions to answer

1. **Running the template in place.** Can `templates/default` be started, type-checked, linted and built where it sits in this repository, with no copy step? What does that cost in install time, and what in the template must then be filled in at scaffold time and not before?
2. **A database with no Docker.** Compare: one shared development project on Supabase; one project for each agent session; a schema for each session inside one project; an in-process Postgres for the access-rule tests only. For each: how true it is to production, how long it takes to be ready, how it is emptied, and what the free plan allows.
3. **Access-rule tests.** What is the fastest true test that a table's rules hold for a stranger, a member and an admin? Uses the answer of `spike-supabase-automation` on whether `test db` runs with no Docker.
4. **Signed-in people in a test.** How are test accounts made and signed in without email, and without meeting Supabase's limits on test email?
5. **Seeing the app.** How does an agent look at a page it changed: its environment's own web preview (decision record 0011), a browser driven by a script, or a picture taken of the page? Which works in each supported cloud environment?
6. **What is pure logic here.** Which parts of the template can be unit-tested under today's rule (validation, role decisions, messages), and which cannot?
7. **Time.** From saving a file to seeing the result: what is it now, and what should the target be? Which of these belong in `pnpm check`?

Requirements covered: none. Source: Spec 12.2; owner's request, 4 December 2026. Phase: 1.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- None.

## Impact

- `docs/research/testing-app-loop.md`, and rows in `docs/build/open-questions.md`.
- Feeds: `research-test-architecture`.
- Guides affected: None.

## Out of scope

- Building anything. The harness is built by `add-test-harness`, after `research-test-architecture` and the owner's ruling.
- Working around a human check, or creating an account for anyone. Where a step needs a person, the finding is that it needs a person.

## Needs from the owner

- A Supabase project to try against. The spike `spike-supabase-automation` needs the same; share it.

## Open questions

- None of the rows in `docs/build/open-questions.md` affects this change. It may add rows.

## Needs

- Needs: Nothing.
- Unblocks: `research-test-architecture`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
