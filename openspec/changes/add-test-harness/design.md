# Design: the test harness: shared pieces and the command loop

## Relies on

- Decision record 0012 and `docs/research/testing-architecture.md`. This change builds layers 1 to 3 of that design and the pieces the later layers share.
- `docs/research/testing-command-loop.md`: every time and every fault quoted here was tried there on 4 December 2026, on Linux, with Node.js 22.23.5, pnpm 10.28.0, npm 10.9.9, Vitest 5.1.2 and ajv 8.20.0.
- `docs/conventions.md`, sections 2 (pure centre, thin edge; input and output are parameters), 4 (the command contract), 5 (outside services behind an interface) and 6 (secrets). It proposes no change to them.
- Decision records 0001, 0003 and 0011.
- The owner's rulings D42 to D45 (`docs/build/decisions.md`, 7 December 2026).
- The contract in `openspec/changes/add-runtime-cli/design.md`.

It changes one thing a guide states: a test file under `packages` may import from `scripts/harness`. Source files may not. The package guides say so after this change, and a row in `docs/build/decisions.md` records it.

## The contract other changes rely on

**Commands.**

| Command | Does | In `pnpm check` |
|---|---|---|
| `pnpm test:commands` | Builds, runs the Vitest project `commands`, then the packed-package trial. Exits 0 only if all three pass | No |
| `pnpm check` | As today, and now also the leak gate and the contract tests | |

**Files.**

| Path | Holds |
|---|---|
| `scripts/harness/recordings/<tool>/<situation>.json` | One recording |
| `scripts/harness/recordings.mjs` | `loadRecording(name)`, which checks the shape, and `answerFrom(recording, program, args)` |
| `scripts/harness/scrub.mjs` | `scrub(text)` and `findLeaks(text)`, both pure |
| `scripts/harness/fake-edge.mjs` | `fakeEdge(recordings, overrides)`: the boundary for unit tests. Its `runProgram` fits the one `doctor` already takes |
| `scripts/harness/stand-ins/` | One program that answers as `supabase`, `vercel` or `gh`, and the folder a test puts first on the path |
| `scripts/harness/scratch-app.mjs` | `makeScratchApp(options)` |
| `scripts/harness/no-terminal.mjs` | `runWithNoTerminal(command, args, options)` |
| `scripts/harness/result-schema.mjs` | `resultProblems(document, exitCode)`, used by both layers |
| `scripts/harness/test-commands.mjs` | `pnpm test:commands` |
| `scripts/harness/secrets.mjs` | `keyShaped()`, the one place a made-up secret is built |
| `packages/plumbwell/schema/result-v1.schema.json` | The published shape of `--json` output, listed in the package's `files` |
| `packages/<name>/test/**/*.loop.test.ts` | Loop tests: the only tests that may start a process |

**A recording.**

```json
{
  "tool": "supabase",
  "version": "3.5.0",
  "date": "2026-12-04",
  "origin": "hand-written",
  "calls": [
    { "args": ["projects", "list", "--output-format", "json"], "exit_code": 1, "stdout": "", "stderr": "..." }
  ]
}
```

`origin` is `recorded` or `hand-written`. Arguments match exactly. Keys are snake_case, as in everything a command prints.

**The fake at the boundary.** The shape the command study tried: `runProgram(program, args)` answers from a recording and throws when there is none; `ask` throws if called; `fetchJson` throws unless the test supplies one; `isInteractive` is false unless the test says otherwise. The module in each package that runs other programs is built by later changes to this shape, so the fake fits it.

**A stand-in program** reads the recordings named in the environment variable `PLUMBWELL_TEST_RECORDING`, separated by commas, appends each call to the file named in `PLUMBWELL_TEST_CALLS`, and exits 97 with "no recorded answer" when it has none. Both variables are set only by loop tests.

**`runWithNoTerminal`** starts a built command with Node's `spawn`, a time limit and a kill signal, in one of two modes: `closed` (input closed) or `silent` (input open, nothing sent). It returns the exit code, whether the limit ended it, and both output streams.

**`makeScratchApp`** copies `templates/default` (without `node_modules`, `.next`, `next-env.d.ts` and `tsconfig.tsbuildinfo`) to a new folder under the system's temporary directory and returns its path and a function that removes it. Options: `empty` (a bare `package.json`, for the packed-package trial), `git` (start a history) and `linkModules` (link `node_modules` from the template installed in place; `add-template-loop` makes that install). It never writes inside the repository.

**Two Vitest settings files.** `vitest.config.ts` is today's include list minus `*.loop.test.*`; `vitest.commands.config.ts` is only the loop tests, under `packages/*/test` and `scripts/harness`. Two projects in one file were planned, but then `pnpm exec vitest run <directory>`, which every guide gives, would run the loop tests as well.

## Choices

- **The harness lives in `scripts`, not in a package.** Nothing under `packages` ships it, the workspace does not list it, and `scripts` already has a guide. It is `.mjs` with types in comments, like the rest of `scripts`. If a package's type-check cannot follow those types from a test file, the first task that meets it adds a small declaration file and corrects this design.
- **Loop tests sit beside the package they test.** A change to a command and its loop test are then one diff. The file name is what keeps them out of `pnpm check`.
- **No recorded web answers.** The commands drive the services through their command-line tools, so the boundary to stand in for is "run a program". A fetch function is passed in at the same boundary if one is ever needed.
- **The contract is held twice** because the study showed each catches what the other misses: the shape caught a renamed key and a changed exit code; stored output caught a reworded sentence and a deleted file.
- **The schema checker is a development-only library at the root.** The command does not check its own output at run time, so the `plumbwell` package gains no dependency (D44).
- **One hang test only.** A test that proves a hang costs its whole time limit (1.5 seconds in the study). Every other no-terminal test ends in tens of milliseconds.
- **The Supabase and Vercel recordings are written by hand** and say so. The real tools are installed by `add-test-systems`, which replaces them with recorded ones. The GitHub one was recorded, since that tool was already on the machine.
- **The payload of exit 10 may hold `checks`.** The published shape found that `doctor` prints it beside the person's step, as `add-doctor` agreed. It is named in the shape; any other extra key fails.
- **The gate cannot see a bare name.** A person's name outside an email address or a home folder has no shape. Whoever records reads the output for names.
- **A scratch app is always outside the repository,** so a test can never leave a file for Git to pick up.

## Time

| | Seconds | From |
|---|---|---|
| `pnpm check` before this change | About 6 | `docs/research/testing-architecture.md`, section 3 |
| Added to `pnpm check` | About 0.25 | Tried in the study: 0.006 for boundary tests, 0.2 to load the schema checker, milliseconds for the gate |
| `pnpm test:commands` | About 3.5 | Tried in the study: 20 tests in 2.2 to 2.5, with a build and a pack |

Task 1.2 and task 5.4 measure both commands in this repository, before and after.

## Run on

To be run on Linux only. Windows and macOS are `add-test-systems`: `.cmd` files need a path of their own there, and a time limit ends only the first process. Nothing here needs the owner's accounts.

## Tests deferred

- The command loop on Windows and macOS, and the tool check (spec 12.2, "on macOS, Windows, Linux"): `add-test-systems`.
- The template layer of spec 12.2 in place: `add-template-loop`. The fresh-copy check exists already as `pnpm template:check`.
- The provisioning layer: `add-test-sandbox`. The skill evaluations: `add-agent-runs`.
- A loop test for each subcommand that does not exist yet. Each later change adds its own.
