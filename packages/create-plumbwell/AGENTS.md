# Guide for agents: `packages/create-plumbwell`

## What this directory is for

`create-plumbwell`: the command a person (or, more often, their agent) runs once to get a new app. It checks the machine, copies the template with the app's name in it, installs with npm and makes the first commit, and it keeps the agent contract while doing so. Signing in, provisioning and the temporary deploy are later changes.

## Layout

- `packages/create-plumbwell/src/bin.ts`: the entry point `npx` runs. The only file that touches `process`; it builds the `Io` and the `System` and calls `run`.
- `packages/create-plumbwell/src/cli.ts`: `run(argv, io, system)`, the whole command as a function. It prints the result and returns the exit code.
- `packages/create-plumbwell/src/scaffold.ts`: the steps in order. It decides and asks the `System` to act.
- `packages/create-plumbwell/src/arguments.ts`, `packages/create-plumbwell/src/app-name.ts`, `packages/create-plumbwell/src/prerequisites.ts`, `packages/create-plumbwell/src/plan.ts`, `packages/create-plumbwell/src/template.ts`: the pure centre. The arguments, the name check, what the machine is missing, what is left to do in the folder, and the rules for the template's files.
- `packages/create-plumbwell/src/messages.ts`: every sentence said to a person, in one place.
- `packages/create-plumbwell/src/outcome.ts`: the result types, with the extra keys a failure here carries.
- `packages/create-plumbwell/src/system.ts`: the `System` type (the folder, other programs, the files, the person at the terminal) and the real one.
- `packages/create-plumbwell/src/programs.ts`: the one module that runs other programs.
- `packages/create-plumbwell/src/copy.ts`: reads and writes the template's files.
- `packages/create-plumbwell/src/contract/`: copies of `packages/plumbwell/src/result.ts` and `packages/plumbwell/src/io.ts`. Never edited here.
- `packages/create-plumbwell/src/build/pack-template.ts`: the build step that copies `templates/default` into the package, into a folder named `template` that Git ignores.
- `packages/create-plumbwell/scripts/copy-contract.mjs`: refreshes the copied contract.
- `packages/create-plumbwell/src/version.ts`: the version, read from `packages/create-plumbwell/package.json`. It is also the template version written into a new app.
- `packages/create-plumbwell/test/`: unit tests, with `packages/create-plumbwell/test/helpers.ts` for a capturing `Io` and a stand-in machine.
- `packages/create-plumbwell/tsconfig.build.json`: what `tsc` emits to `dist`; `packages/create-plumbwell/tsconfig.json` type-checks the tests too.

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

- **The contract is `packages/plumbwell`'s, copied.** `--json`, exits 0, 1 and 10, the human-action payload and the hiding of secrets come from `packages/create-plumbwell/src/contract/`. To change the contract, change the original, then run `pnpm --filter create-plumbwell contract:copy`. `packages/plumbwell/AGENTS.md` has the contract's rules.
- **Input and output are parameters.** `run(argv, io, system)` is handed what it reads, where it writes and the machine it acts on, and returns the exit code. Nothing below `bin.ts` reads `process`, writes to `console` or calls `process.exit`.
- **Decide in the centre, act through the `System`.** A new step is a pure decision with a unit test, and one call on the `System`. Only `programs.ts` starts a program; only `copy.ts` and `system.ts` touch files.
- **Each step first checks whether it is done**, from what is on disk and in Git, never from a stored flag: the marker file `.plumbwell/project.json` (written last by the copy), the file npm writes when an install finishes, and whether the marker is in a commit.
- **It must work with no terminal to prompt in.** Check `io.isTerminal` before asking. When it is false, return a result that names what is needed; never wait.
- **Every sentence is in `messages.ts`**, written for a non-developer: what happened and the one thing to do next. What another program printed goes in a failure's `detail`, never in `say`.
- **An expected failure is a `failed` result** with a stable snake_case `code`. An exception means a bug and becomes `internal_error`.
- **The template is data.** Nothing here imports from `templates`. The build copies it; the copy is never edited or committed. npm leaves some names out of a package (`.gitignore`, `.npmrc`, `package.json` and others), so the build stores them under another name and the scaffold gives each its own name back; `template.ts` has the list.
- **A program that npm installs is a `.cmd` file on Windows.** `programs.ts` starts those through a shell as one line, and refuses an argument that would need quoting.
- **Few runtime dependencies** (none today). The package is downloaded by `npx` on every first run. Node's own modules first; a change that adds a library says why in its design.
- **Never print a secret**, and never write one anywhere but the settings file the specification names.
- **Built with `tsc`, then the template copy.** ESM, Node 22.20 or later, relative imports written with `.js`.

## Testing here

- Unit tests for pure logic: the arguments, the name, the findings, the plan, the template's rules, every message, and the whole command against the stand-in machine in the helpers. No unit test starts a process, reaches the network or needs an account.
- The command loop, `packages/create-plumbwell/test/commands.loop.test.ts`, runs the built command with no terminal and makes an app without installing it.
- Every `--json` document in the tests is held to the published shape in `packages/plumbwell/schema`. The `--help` text is stored in `packages/create-plumbwell/test/stored/help.txt`; after a wanted change, run the tests with `-u` and read the difference.
- A test may import from `scripts/harness`; a source file may not.
- `packages/create-plumbwell/test/contract.test.ts` fails when a copied contract file differs from its original.

```sh
pnpm exec vitest run packages/create-plumbwell
pnpm --filter create-plumbwell typecheck
pnpm --filter create-plumbwell build
pnpm --filter create-plumbwell template:check
pnpm exec biome check packages/create-plumbwell
pnpm test:commands
```

- `template:check` says whether the copy of the template inside the package is current. A build always makes it current.
- `pnpm test:commands`, after every change here, packs the package, installs it in an empty app and makes an app with it: that shows a file missing from the package. It does not install the made app's own packages; run `pnpm template:check` when how the template is carried or copied changes.

## How it connects

- **Imports:** nothing from the workspace, and no library.
- **Copies from:** `packages/plumbwell` (the contract, committed) and `templates/default` (the template, at build time).
- **Runs:** `git` and `npm`, through `programs.ts`.
- **Writes:** only inside the app's folder: the template's files and `.plumbwell/project.json` with `template_version`.
- **Published:** to npm as `create-plumbwell`. Nothing is published until the owner chooses a licence.

## When to change this guide

When a file or folder is added or moved here, when a runtime dependency is added, when a flag, a failure code or a key of the result changes, or when the way input and output are passed changes. The change that does it updates this guide in the same pull request and names it in its proposal.
