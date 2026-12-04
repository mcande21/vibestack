# Tasks

## 1. The package

- [x] 1.1 Create `packages/plumbwell` with `package.json` (name `plumbwell`, private, exact versions), the two `tsconfig` files and `src/bin.ts`, in the shape of `packages/create-plumbwell`.
- [x] 1.2 Write `packages/plumbwell/AGENTS.md` with its seven sections and the `CLAUDE.md` beside it. Add its row to the root guide's table.

## 2. The frame

- [x] 2.1 `src/result.ts`: the three result shapes, the exit constants, and the function that builds a human-action payload and refuses a missing `say` or `then`.
- [x] 2.2 `src/io.ts`: the `Io` type and `hideSecrets`, with the wrapper that passes every write through it.
- [x] 2.3 `src/commands/registry.ts`: the `Command` type and the empty list.
- [x] 2.4 `src/cli.ts`: `run(argv, io)`. Finds the command, runs it, prints the result as text or as one JSON document, and returns the exit code. `--help` lists the registry; `--version` prints the version.
- [x] 2.5 A failure inside a command becomes a `failed` result with a plain sentence. The technical detail goes to standard error only when asked for.

## 3. Unit tests

- [x] 3.1 Each result shape gives its exit code and its JSON document; an unknown command exits 1 with the plain sentence.
- [x] 3.2 With `--json`, standard output is one document and progress is on standard error.
- [x] 3.3 The payload builder refuses a missing field.
- [x] 3.4 `hideSecrets` masks a secret's value in text and in JSON, and leaves a short value alone. Build the key-shaped value from parts at run time.

## 4. Finish

- [x] 4.1 Update the root guide's "State of the repository" and `README.md` to say what is installed, and run `pnpm guides:check`.
- [x] 4.2 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
