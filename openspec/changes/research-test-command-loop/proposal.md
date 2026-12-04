# Proposal: Testing research: a fast loop for the commands

Tracked in: [mcande21/vibestack#6](https://github.com/mcande21/vibestack/issues/6)

## Why

An agent building `create-plumbwell` or `plumbwell` needs to try its work in seconds, many times an hour, or the build crawls and faults reach the owner. Today the only tests are unit tests of pure logic (root guide, "Testing, for now"). The commands' real work is copying a template, installing, and driving three outside tools, and none of that can be tried quickly yet. The specification names the eventual tests (spec 12.2) but not how a fast loop is built. The owner asked for this research on 4 December 2026.

## What Changes

Research only. Nothing here ships and no test tool is added to the repository.

- Answer the questions below and write the findings to `docs/research/testing-command-loop.md`, conclusion first, each fact with where it was checked and on what date.
- Build the smallest version of each option in the scratch area against today's `create-plumbwell`, and time it. No trial code is committed.
- Recommend one option where there is a choice, with what it costs and what it rules out.
- Put anything the owner must choose in `docs/build/open-questions.md` with the default the build uses meanwhile.
- Correct the product specification's section 15 (sources) and any change in `openspec/changes/` that the findings prove wrong.

### Questions to answer

1. **A scratch app in seconds.** How fast can a scaffolded app appear in a scratch folder? Compare a run with no install, an install from a warm package store, and one ready-made app copied for each test. Measure each.
2. **Standing in for GitHub, Supabase and Vercel.** Three ways: a boundary in the code where a test passes in recorded answers; small stand-in programs placed first on the path; recorded web answers. Which keeps unit tests free of child processes (the root guide's rule), which catches the most real faults, and how are recordings refreshed without a key, a project identifier or a name ending up in the repository?
3. **Holding the contract still.** How are `--json` output, the exit codes and the human-action payload (spec 5.2) pinned so that a change to them is seen: stored output, a published shape that the skills also read, or both?
4. **No terminal.** How does a test run a command as an agent does, with no terminal to prompt in, and prove that it stops with a result and does not hang?
5. **The built package, not the source.** How is the packed package tried inside a scratch app, so that a missing file or a wrong entry point is caught before a person meets it?
6. **Three operating systems.** What is the cheapest way to run the loop on Windows and macOS as well as Linux, and how often does it need to?
7. **Time.** What does each option add to `pnpm check`, which must stay well under a minute? What runs outside it, and with which one command?

Requirements covered: none. Source: Spec 12.2; owner's request, 4 December 2026. Phase: 1.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- None.

## Impact

- `docs/research/testing-command-loop.md`, and rows in `docs/build/open-questions.md`.
- Feeds: `research-test-architecture`.
- Guides affected: None.

## Out of scope

- Building anything. The harness is built by `add-test-harness`, after `research-test-architecture` and the owner's ruling.
- Working around a human check, or creating an account for anyone. Where a step needs a person, the finding is that it needs a person.

## Needs from the owner

- Nothing.

## Open questions

- None of the rows in `docs/build/open-questions.md` affects this change. It may add rows.

## Needs

- Needs: Nothing.
- Unblocks: `research-test-architecture`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
