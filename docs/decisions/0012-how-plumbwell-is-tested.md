# 0012. How Plumbwell is tested

Date: 2026-12-07
Status: accepted, 2026-12-30 (D49)
Decided by: owner

## Context

Plumbwell is built mainly by agents. Until now an agent could test only pure logic (root guide, "Testing, for now"). That keeps the loop fast, but it leaves four things untried until a person finds the fault: the built commands, the template app, set-up against real services, and what an agent does with the words we ship.

Four studies looked at each of the four (`docs/research/testing-command-loop.md`, `testing-app-loop.md`, `testing-cloud-sandbox.md`, `testing-agent-runs.md`). Each recommends its own tools. Without one design over them, an agent would not know which test to run, `pnpm check` would slow as each was added, and the same fixture would be built several times. `docs/research/testing-architecture.md` is that design. The owner has already ruled on its parts (D25, D42 to D48 in `docs/build/decisions.md`); this record joins them into one rule.

It is a record and not a row because it sets where every later test goes, what every guide says under "Testing here", and what `pnpm check` may ever hold.

## Decision

Plumbwell is tested in eight layers, cheapest first. An agent runs the cheapest layer that can show its work is right.

| # | Layer | Command | Runs |
|---|---|---|---|
| 1 | Checks of the files | `pnpm check` | Before every commit |
| 2 | Unit tests of pure logic, with fakes fed by recordings | `pnpm check` | Before every commit |
| 3 | Command loop: the built command with no terminal, stand-in programs, the packed package | `pnpm test:commands` | On demand; every pull request on Linux; Windows and macOS as D43 rules |
| 4 | Template loop: the template in place with its in-process access-rule tests; a fresh copy before a merge | `pnpm test:template`, `pnpm template:check` | On demand; pull requests that touch the template |
| 5 | Tool check: our flags against the pinned real tools, signed out | `pnpm test:tools` | When a pinned tool changes, and weekly |
| 6 | Sandbox of real services | `pnpm test:sandbox` | On demand, once the owner has made the accounts; no schedule yet (D46) |
| 7 | Agent runs: routing, step, journey | `pnpm test:agents` | Only with the owner's leave and a capped key (D47) |
| 8 | A person walking a journey | None | Before each phase ships |

Five rules hold it together:

1. **`pnpm check` holds layers 1 and 2 only.** No test in it starts a process, reaches the network, needs an account or opens a browser. It stays under 20 seconds; a change that would pass that asks the owner first.
2. **One command for each other layer**, outside `pnpm check`. Each directory guide names the ones that apply there.
3. **Shared pieces are built once**, in `scripts/harness/`: the recordings, the scrub and its gate, the scratch-app maker, the stand-in programs. A stand-in answers only from a recording.
4. **Code that can delete on a real service lives only in `scripts/sandbox/`**, acts only on resources that carry the sandbox mark, and is imported by nothing that ships.
5. **Safety never rests on a rate.** "No secret" and "no table without Row Level Security" are held by checks in layers 1, 2 and 4. Agent runs report rates; facts decide a pass, and a voice judgment only advises (D48).

It is built as six changes in this order: `add-test-harness`, `add-template-loop`, `add-skill-checks`, `add-test-systems`, `add-test-sandbox`, `add-agent-runs`.

## Alternatives

- **Keep today's rule: unit tests of pure logic, everything else by hand.** Nothing to build. But the command study found five packaging faults out of five that unit tests passed, and the app study found a hole in an access rule that a reading of the migration file passed. Those faults would reach the owner.
- **Put the fast loops inside `pnpm check`.** The command loop is about 3.5 seconds and the template's checks about 13, so the total would still be under half a minute. Ruled out by the owner (D42): the check before a commit stays free of child processes, so it stays the same on every machine.
- **Adopt one framework for all of it.** None covers commands, a template, real services and three agents. The owner has ruled for a small runner of our own for agent runs (D48).
- **One change that builds every layer.** More than one session's work, and two of the layers cannot run until the owner provides accounts and a key.

## What follows

- The root guide's "Testing, for now" is replaced by the wording drafted in `docs/research/testing-architecture.md`, section 9. `add-test-harness` applies it.
- Every directory guide's "Testing here" names its layers and commands, each edited by the change that builds the command.
- A new kind of test goes into the layer it belongs to. A new layer, or a new test tool, needs a change the owner has agreed.
- A change's design lists under "Tests deferred" the layers it should have and does not yet.
- Running costs nothing each month under today's rulings; continuous integration is estimated to stay inside what GitHub includes.

## Revisit when

`pnpm check` nears 20 seconds; the owner starts a scheduled sandbox run or allows agent runs beyond the first trial; a first run on Windows or macOS shows the command loop needs a different shape there; or a layer goes a phase without catching anything.
