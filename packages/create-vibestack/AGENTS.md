# Guide for agents: `packages/create-vibestack`

## What this directory is for

`create-vibestack`: the command a person (or, more often, their agent) runs once to get a new app. It checks the machine, copies the template, installs, and makes the first commit. Today it only answers `--help` and `--version`; everything else is still to be built.

## Layout

- `packages/create-vibestack/src/bin.ts`: the entry point `npx` runs. It only calls `run` and sets the exit code.
- `packages/create-vibestack/src/cli.ts`: `run(argv, out)`, the whole command as a function.
- `packages/create-vibestack/src/version.ts`: the version, read from `packages/create-vibestack/package.json`.
- `packages/create-vibestack/test/`: unit tests.
- `packages/create-vibestack/tsconfig.build.json`: what `tsc` emits to `dist`; `packages/create-vibestack/tsconfig.json` type-checks the tests too.

## Before you work here

- `docs/conventions.md`: the names, the shape of the code and the habits that apply everywhere.
- `docs/decisions/README.md`: records 0003 and 0004.
- `docs/spec/01-product-specification.md`, sections 5 (architecture and the agent contract) and 8 (provisioning).
- `docs/build/decisions.md`, for anything the specification leaves open.

### Skills

- `context7`: if your session has it, before relying on a flag of the Supabase or Vercel command-line tools, or a Node API you have not used here.
- `supabase:supabase`: if your session has it, before writing anything that creates or links a Supabase project.
- `vercel:vercel-cli`: if your session has it, before writing anything that calls the Vercel command-line tool.

## Conventions

- **Few runtime dependencies.** The package is downloaded by `npx` on every first run. Use Node's own modules (`node:util` for arguments) until a change shows a library is needed, and say why in its design.
- **Input and output are parameters.** `run(argv, out)` takes its arguments and where to write, and returns the exit code. Nothing below it reads `process.argv`, writes to `console` or calls `process.exit`, so every path can be tested as a function.
- **It must work with no terminal to prompt in.** An agent runs this more often than a person does. A command that needs an answer it cannot get exits with a result that says so; it never waits.
- **Messages are for a non-developer.** One plain sentence about what happened and the one thing to do next. Never a stack trace as the message.
- **Never print a secret**, and never write one anywhere but the settings file the specification names.
- **Built with `tsc` only.** ESM, Node 22.20 or later, relative imports written with `.js`.

## Testing here

- Unit tests for pure logic: argument parsing, messages, decisions about what to do next. No test spawns a process, reaches the network or needs an account.

```sh
pnpm exec vitest run packages/create-vibestack
pnpm --filter create-vibestack typecheck
pnpm --filter create-vibestack build
```

- After a build, run the built entry point with `--help` to see the command start. Scaffolding to a real folder and provisioning against real accounts are run by hand for now.

## How it connects

- **Imports:** nothing from the workspace.
- **Reads:** the contents of `templates/default`, which it copies into a new app (not wired up yet).
- **Published:** to npm as `create-vibestack`. Nothing is published until the owner chooses a licence.

## When to change this guide

When a file or folder is added or moved here, when a runtime dependency is added, or when the way input and output are passed changes. The change that does it updates this guide in the same pull request and names it in its proposal.
