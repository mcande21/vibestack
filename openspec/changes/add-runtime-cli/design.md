# Design: The plumbwell command and the agent contract

## Relies on

- `docs/conventions.md`, sections 1 (names), 2 (shape of the code), 3 (the registry), 4 (commands) and 6 (secrets). It proposes no change to them.
- Decision records 0003 (skills hold judgment, commands hold procedure) and 0004 (derive state, do not store it).
- Product specification, sections 5.1 and 5.2.

## The contract other changes rely on

**Package.** `packages/plumbwell`, package name `plumbwell`, one binary `plumbwell`. Private and at version `0.0.0` until the owner chooses a licence. ESM, built with `tsc` only, Node 22.20 or later, the same shape as `packages/create-plumbwell`.

**Entry.** `run(argv, io)` returns the exit code. `io` holds `stdout` and `stderr` (each writes one line), `isTerminal` and `env`. Nothing below `src/bin.ts` reads `process` or writes to `console`. `run` takes the list of commands as an optional third argument, which defaults to the registry, so that a test can hand it stand-in commands.

**A subcommand** is a value in `src/commands/registry.ts`, one line each:

```ts
export interface Command {
  name: string; // "doctor", "secret set"
  summary: string; // one line for --help
  run(args: string[], io: Io): Promise<Result>;
}
```

**A result** is one of three shapes. The frame turns it into the exit code and the output; a subcommand never prints its own result or picks its own exit code.

| `status` | Exit | Other keys |
|---|---|---|
| `ok` | 0 | whatever the command documents |
| `failed` | 1 | `say`, and `code` (a stable snake_case name for the failure) |
| `human_action_required` | 10 | `step`, `say`, `then`, and `url` and `verify` where they apply |

**Building a result.** `ok(details)`, `failed(code, say)` and `humanAction({ step, say, thenRun, url, verify })`. The builder's input names the next command `thenRun` and the payload's key is `then`: the linter refuses an object written with a `then` key, because such an object can be taken for a promise, and this keeps that out of every subcommand. The frame checks the shape of whatever a command returns before it prints it, so a result made without the builders is held to the same rules.

**Finding the command.** The words at the start of the arguments are matched against the registry and the longest name wins, so `secret set` is found before `secret`. The arguments left over go to the command.

**Flags every command has:** `--json`, `--help` and `--debug`. The frame takes them wherever they are written and they do not reach the command; everything after `--` does. `--version` is read only when no command is named. A command that changes something outside the machine also has `--yes` (conventions, section 4); the first such command adds it to the frame.

**Output.** With `--json`, standard output is the one document, for every result including help and the version. Without it, the result's `say` is printed: on standard output for `ok` and for a human action (followed by the link, the next command and the check), on standard error for `failed`. `plumbwell` with no arguments prints the help and exits 0.

**Failures the frame itself reports,** by `code`: `unknown_command`, `unknown_option`, and `internal_error` for an exception inside a command or a result the contract does not allow. For `internal_error` the person gets one plain sentence; the technical detail goes to standard error only with `--debug`.

**Constants:** `EXIT_OK = 0`, `EXIT_FAILED = 1`, `EXIT_HUMAN_ACTION = 10`.

**Printing.** `io` is wrapped once (`hideSecretsIn`) so that every write passes through `hideSecrets(text, env)`, which replaces with `[hidden]` the value of each setting in `env` whose name ends `_KEY`, `_SECRET`, `_TOKEN` or `_PASSWORD`. A value shorter than eight characters is not searched for, so that a short value does not mask ordinary words. A value is also searched for as it is written inside a JSON document, where quotes and backslashes are escaped.

## Choices

- **Arguments with `node:util` `parseArgs`,** as `create-plumbwell` does. No library.
- **The payload is built by one function** that refuses a missing `step`, `say` or `then`. A half-made payload is a bug, and it is caught in a unit test, not by a person.
- **No shared package with `create-plumbwell` yet.** Two packages share three constants and one shape. `add-scaffold-command` decides whether to import them or copy them under the "one source for anything copied" rule.

## Run on

Linux. Nothing here differs by operating system; nothing needs the owner's accounts.

## Tests deferred

- The product specification (12.2) names a contract test of every command's `--json` output. There is one command with nothing in it, so the unit tests of the frame are that test for now. `add-test-harness` takes it up.
