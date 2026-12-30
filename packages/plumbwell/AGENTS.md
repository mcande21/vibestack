# Guide for agents: `packages/plumbwell`

## What this directory is for

`plumbwell`: the command a generated app carries as a development dependency. Every Plumbwell skill calls it, so that a procedure runs the same way on every run. This package holds the frame that every subcommand is built on, and the contract the frame keeps for all of them: `--json`, three exit codes, the human-action payload, and no secret in anything printed. Today it answers `--help` and `--version` and has `doctor`, `design build`, `design init` and `conventions build`; later changes each add a subcommand.

## Layout

- `packages/plumbwell/src/bin.ts`: the entry point. The only file that touches `process`; it builds the `Io` and calls `run`.
- `packages/plumbwell/src/cli.ts`: `run(argv, io)`, the frame. It finds the command, runs it, prints the result and returns the exit code.
- `packages/plumbwell/src/result.ts`: the three result shapes, the exit constants, and the builders `ok`, `failed` and `humanAction`.
- `packages/plumbwell/src/io.ts`: the `Io` type, and `hideSecrets` with the wrapper that passes every write through it.
- `packages/plumbwell/src/commands/registry.ts`: the `Command` type and the list of subcommands, one line each.
- `packages/plumbwell/src/commands/doctor.ts`: `plumbwell doctor`. It reads `--quick` and `--only` and joins the parts under `packages/plumbwell/src/doctor/`.
- `packages/plumbwell/src/doctor/registry.ts`: the `Check` type and the list of doctor's checks, one line each. `packages/plumbwell/src/doctor/check.ts` holds what a check is handed (`Context`) and what it returns.
- `packages/plumbwell/src/doctor/checks/`: the checks, one file per group. Each is a pure `decide...` function and a `Check` whose `run` reads the values for it.
- `packages/plumbwell/src/doctor/order.ts` and `packages/plumbwell/src/doctor/document.ts`: the order checks run in, `waiting` and `skipped`, the one next step, and the result.
- `packages/plumbwell/src/doctor/state.ts`: the only reader and writer of `.plumbwell/project.json` and `.plumbwell/local.json`.
- `packages/plumbwell/src/doctor/edge.ts`: the only module of doctor that reads files or the clock, or asks for a program to be run.
- `packages/plumbwell/src/design/commands.ts`: `plumbwell design build` and `plumbwell design init`, and the only module of the design code that reads and writes files. `packages/plumbwell/src/design/run.ts` holds what each does, given the app's files.
- `packages/plumbwell/src/design/design-file.ts`, `packages/plumbwell/src/design/theme.ts`, `packages/plumbwell/src/design/look.ts`, `packages/plumbwell/src/design/colour.ts` and `packages/plumbwell/src/design/questions.ts`: the pure parts. Reading `DESIGN.md`; the theme block and the dark colours; answers to a look and the text of `DESIGN.md`; contrast and lightness; the wording of the set-up questions.
- `packages/plumbwell/src/conventions/commands.ts`: `plumbwell conventions build`, and the only module of the conventions code that reads, writes and removes files. `packages/plumbwell/src/conventions/run.ts` holds what the command does, given the app's files.
- `packages/plumbwell/src/conventions/rule.ts` and `packages/plumbwell/src/conventions/plan.ts`: the pure parts. Reading one rule file; and the planner, which turns the rules and the files as they are into the text of every built file, the marks, the budgets and the paths in an app.
- `packages/plumbwell/src/commands/check.ts`: `plumbwell check`. `packages/plumbwell/src/checks/registry.ts` lists its checks, one line each, and `packages/plumbwell/src/checks/check.ts` holds what a check is handed (`CheckInput`) and gives back.
- `packages/plumbwell/src/checks/run.ts`: the options, the text and data of a failure, and the result. `packages/plumbwell/src/checks/edge.ts` is the only module of the checks that reads files and asks Git. Every other file there is one check, or a reader it uses: `packages/plumbwell/src/checks/source.ts` for code, `packages/plumbwell/src/checks/sql.ts` for migrations, `packages/plumbwell/src/checks/advisors.ts` for Supabase's advisors.
- `packages/plumbwell/src/guides/rules.ts`: the pure rules of `plumbwell guides check`, for a generated app's guides and decision records, and the list of its working directories. `packages/plumbwell/src/guides/commands.ts` reads the files.
- `packages/plumbwell/src/programs.ts`: the one module that runs other programs, with a time limit and no input.
- `packages/plumbwell/scripts/copy-conventions.mjs`: copies `conventions/base` into the template's rule files. Not part of the built package.
- `packages/plumbwell/src/version.ts`: the version, read from `packages/plumbwell/package.json`.
- `packages/plumbwell/test/`: unit tests, with `packages/plumbwell/test/helpers.ts` for a capturing `Io` and a stand-in command.
- `packages/plumbwell/schema/result-v1.schema.json`: the published shape of what `--json` prints, shipped in the package.
- `packages/plumbwell/tsconfig.build.json`: what `tsc` emits to `dist`; `packages/plumbwell/tsconfig.json` type-checks the tests too.

## Before you work here

- `docs/conventions.md`: the names, the shape of the code and the habits that apply everywhere. Section 4 is the contract this package keeps.
- `docs/decisions/README.md`: records 0003 and 0004.
- `docs/spec/01-product-specification.md`, sections 5.1 and 5.2 (the command and the agent contract).
- `docs/build/decisions.md`, for anything the specification leaves open.

### Skills

- `context7`: if your session has it, before relying on a flag of the Supabase or Vercel command-line tools, or a Node API you have not used here.
- `supabase:supabase`: if your session has it, before writing a subcommand that creates, links or queries a Supabase project.
- `vercel:vercel-cli`: if your session has it, before writing a subcommand that calls the Vercel command-line tool.

## Conventions

- **A subcommand is one file and one line.** Write it under `packages/plumbwell/src/commands/` and add its line to the registry. Touch the frame only when every command needs the change.
- **A subcommand returns a result; the frame prints it.** `run(args, io)` returns `ok(...)`, `failed(code, say)` or `humanAction(...)`. It never writes its result, never picks an exit code and never calls `process.exit`. Progress for people goes to `io.stderr`.
- **Exit 0, 1 or 10 and no other**, from `EXIT_OK`, `EXIT_FAILED` and `EXIT_HUMAN_ACTION`.
- **An expected failure is a `failed` result** with a stable snake_case `code` and one plain sentence. An exception means a bug: the frame turns it into `internal_error`, and shows the detail on standard error only with `--debug`.
- **Build the exit-10 payload with `humanAction`.** Its input names the next command `thenRun`; the payload's key is `then`. It throws when `step`, `say` or the next command is missing.
- **Keys in a result are snake_case.**
- **A doctor check is one object and one line.** Write it in the file of its group under `packages/plumbwell/src/doctor/checks/` and add its line to the registry of checks; touch nothing else. Its id is snake_case and never changes. `needs` names the checks that must be `ok` first, and `network: true` is what makes `--quick` skip it.
- **A check decides from plain values.** It asks the machine only through its `Context`, and returns `okCheck`, `todoAuto`, `todoHuman` or `warn` with one plain sentence. When it cannot find out, it returns `warn` saying "not known", never `ok`.
- **A check of `plumbwell check` is one object and one line** in its registry. It decides from its `CheckInput` alone, gives each fault a `fix` an agent can act on without reading anything else, and never prints a value it found. When it cannot find out, it throws `CannotKnow`: it is then listed under `not_run` and the command does not pass. A part that was left out goes in the outcome's `not_run`, is always said, and does not fail it. `rules` names the rule files in `conventions/base` it holds, whose `check` field names it back; a unit test compares the two.
- **Doctor asks about the machine and the accounts; `check` asks about the app's files.** They share nothing but the program runner.
- **Every other program is run through `packages/plumbwell/src/programs.ts`.** The flags of an outside tool are kept in one place each.
- **A command lists its own options in `flags`.** `pnpm skills:check` reads them as text, so keep `name` and `flags` as plain literals.
- **No status comes from a state file.** A check cannot read the cache in `.plumbwell/local.json`; state files are read and written through the state module only.
- **Never ask without a terminal.** Check `io.isTerminal` first, and ask through `io.ask`, which is there only when a person can answer. When it is false, return a result that names what is needed; never wait.
- **Frame flags:** `--json`, `--help` and `--debug` are taken by the frame wherever they are written, and do not reach the command. Everything after `--` does.
- **Write only through `io`.** The frame wraps it so that the value of any setting named `*_KEY`, `*_SECRET`, `*_TOKEN` or `*_PASSWORD` is replaced with `[hidden]`. Writing to `console` or `process` goes round that.
- **Few runtime dependencies** (none today). Node's own modules first; a change that adds a library says why in its design.
- **Built with `tsc` only.** ESM, Node 22.20 or later, relative imports written with `.js`.

## Testing here

- Unit tests for pure logic: the frame, the results, the hiding of secrets, and each subcommand's decisions. Hand `run` a list of stand-in commands as its third argument. No unit test starts a process, reaches the network or needs an account.
- A doctor check is tested through its `decide...` function, and the command through `runDoctor` with the stand-in machine and checks in `packages/plumbwell/test/doctor/stand-in.ts`.
- The design tests are under `packages/plumbwell/test/design/`, with the app's files held in memory by `packages/plumbwell/test/design/fixtures.ts`. One of them reads `templates/default/DESIGN.md` and `templates/default/src/app/globals.css` and fails when either is not what the commands write.
- The conventions tests are under `packages/plumbwell/test/conventions/`, with the app's files held in memory by `packages/plumbwell/test/conventions/fixtures.ts`. `packages/plumbwell/test/conventions/template.test.ts` reads `conventions/base` and `templates/default` and fails when the template's rule files are not exact copies, or its built files are not what the command writes. When it fails, run `pnpm --filter plumbwell conventions:copy`, build the package, and run the built `conventions build` in `templates/default`.
- The checks' tests are under `packages/plumbwell/test/checks/`, with an app in memory from `packages/plumbwell/test/checks/fixtures.ts`. `packages/plumbwell/test/checks/template.test.ts` runs every check on the template as it is. The advisors are tested from recordings and have never been run on a hosted project.
- `packages/plumbwell/test/result-shape.test.ts` holds what `--json` prints to `packages/plumbwell/schema/result-v1.schema.json`, the published shape. A new kind of result is added there. The `--help` text is stored in `packages/plumbwell/test/stored/help.txt`; after a wanted change, run the tests with `-u` and read the difference.
- The command loop, `packages/plumbwell/test/commands.loop.test.ts`, runs the built command with no terminal. It takes every command from the registry, so a new one is tried without a line there.
- A test may import from `scripts/harness`; a source file may not. Code that runs an outside tool is tested with `fakeEdge` and a recording.
- A test that needs a key-shaped value takes it from `keyShaped()` in the helpers, which builds it at run time.

```sh
pnpm exec vitest run packages/plumbwell
pnpm --filter plumbwell typecheck
pnpm --filter plumbwell build
pnpm exec biome check packages/plumbwell
pnpm test:commands
```

- Run `pnpm test:commands` after every change here. It builds first.

## How it connects

- **Imports:** nothing from the workspace, and no library.
- **Copies:** `conventions/base` into `templates/default/.agents/skills/plumb-conventions/rules/`, with `pnpm --filter plumbwell conventions:copy`. In an app the command reads those copies and the app's own `conventions` folder; it never reads this repository's catalogue.
- **Imported by:** nothing yet. `packages/create-plumbwell` keeps the same exit codes; the change `add-scaffold-command` decides how the two share them.
- **Used by:** the skills under `skills` and the generated app's own scripts, which call the command and read its `--json` document. The app's guide for agents describes the contract once.
- **Published:** to npm as `plumbwell`. Nothing is published, and the package stays private, until the owner chooses a licence.

## When to change this guide

When a file or folder is added or moved here, when the contract changes (a flag of the frame, a result shape, an exit code, the rule for hiding secrets), or when a runtime dependency is added. Adding a subcommand does not change this guide unless it adds a module others must go through, such as the one that runs other programs. The change that does it updates this guide in the same pull request and names it in its proposal.
