# Design: check every skill's file before every commit

## Relies on

- Decision record 0012 and `docs/research/testing-architecture.md`, layer 1.
- `docs/research/testing-agent-runs.md`, section 6, which lists the checks. **None was tried there**: `skills` held no skill. The format rules come from the published Agent Skills standard, read on 4 December 2026; task 1.2 reads it again.
- `docs/conventions.md`, sections 1 (a skill's name), 2 (a module that enforces rules says so at its top), 3 (one source for anything copied) and 7 (name the outcome, not one agent's feature). It proposes no change.
- Decision records 0001, 0005 and 0011.
- The shape of the two checks that exist: `scripts/guides/` and `scripts/conventions/`.

## The contract other changes rely on

| Command | Does | In `pnpm check` |
|---|---|---|
| `pnpm skills:check` | Reads every skill under `skills` and `library`, and the copies; one plain line for each problem; exits 1 if there is any | Yes |

- `scripts/skills/rules.mjs`: the rules, pure, text in and problems out. `scripts/skills/check.mjs`: reads the files and prints. `scripts/skills/rules.test.mjs`: the unit tests.
- **A problem** is one line: the file, the line where there is one, what is wrong, and what to do.
- **Warnings** do not fail the check: a description over 300 characters, and two descriptions that share most of their trigger words.
- **The list of words that belong to one agent** is one file, `scripts/skills/agent-words.json`, so that adding a word is one line. A line of a skill may carry a marker that allows one, and the check counts those.
- **The command table** is read from `packages/plumbwell/src/commands/registry.ts` as text. Nothing is built or run.

## Choices

- **Written here, not adopted.** The published checker for the format calls itself a demonstration and is in another language; its rules are about ten lines of logic.
- **A third check beside two of the same shape,** not a general one. Each reads a different kind of file, and one pattern is easier for an agent to follow than one clever tool.
- **Rules that need judgment are warnings.** Whether two descriptions compete is for a routing run to show (`add-agent-runs`).
- **About 5,000 tokens for a body is counted roughly,** at four characters a token, and is a warning: the line count is the hard rule.
- **Time.** Estimated at 0.4 seconds, as the guides check takes, since both read a few dozen text files. Task 3.3 measures it.

## Run on

To be run on Linux. It reads text and paths only; paths are joined with Node's own functions so that it runs the same on Windows.

## Where the build differs from the plan

- **The standard was read again on 30 December 2026** (agentskills.io/specification). Nothing differs from this design. It has an `allowed-tools` field, marked experimental, which lists one agent's tools by name; the check refuses it.
- **A command lists its flags** in a new `flags` field of `Command`, since the code had no table to read. A loop test types each one.
- **`scripts/skills/planned.json`** holds the two skills the app's guide names before they are built, `plumb-ship` and `plumb-ui`, each with the open change that builds it. The check fails when one exists, or when its change is no longer open.
- **`pnpm skills:copy`** was added, because there was nothing to compare: neither skill had been copied into the template. `plumb-conventions` was in one of the two folders only, and now its one file is in both.
- **Time.** The skills check takes 0.3 seconds. `pnpm check` took 6.5 seconds before it and 7 to 9 after all three changes of 30 December (113 more unit tests, five more checks of the template), on Linux. The limit is 20.

## Tests deferred

- The skill evaluations of the product specification, section 12.2: `add-agent-runs`.
- An agent's own validator for skill files: it starts a program, so it is not part of this check.
