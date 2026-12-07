# Design: the command loop on Windows and macOS, and a check against the real tools

## Relies on

- Decision record 0012 and `docs/research/testing-architecture.md`, layers 3 and 5.
- `docs/research/testing-command-loop.md`, sections 2 and 6. The tool check was tried there on Linux on 4 December 2026 (Supabase tool 3.5.0, Vercel tool 68.6.0, GitHub tool 2.89.0): six help calls in 2.3 seconds after an install of 17.5 seconds and 364 MB. **Nothing about Windows or macOS was tried**; it is from Node.js 22 documentation, read the same day.
- `docs/conventions.md`, sections 3 (one source for anything copied), 5 (versions are exact; actions pinned to a commit) and 6.
- The owner's rulings D43 and D46. The contract in `openspec/changes/add-test-harness/design.md`.

It proposes no change to a convention.

## The contract other changes rely on

| Command | Does | In `pnpm check` |
|---|---|---|
| `pnpm test:tools` | Installs the pinned tools if absent; checks flags and signed-out answers | No |
| `pnpm test:tools --record` | Also rewrites the signed-out recordings from the real tools | No |

- **The flags checked are the ones in the recordings.** Every call in a recording names a tool, a subcommand and its flags, so the recordings are the list; there is no second list to keep.
- **The pins** are read from one file, `scripts/harness/tools.json`: each tool's name, exact version and how it is installed. When a command in `packages` comes to pin a tool itself, this file is replaced by reading that pin, so there is one source.
- **The tools are installed outside the repository,** in a folder under the user's cache directory named for the versions, so a second run installs nothing.
- **Workflows.** The matrix job is in `ci.yml`, started by path. A second file, `weekly.yml`, runs all three systems and `pnpm test:tools` on a schedule and by hand. Every action is pinned to a commit.

## Choices

- **Windows before macOS** where only one can run: it is where the specification expects the faults, and a minute there costs a sixth of a macOS minute.
- **Stand-ins on Windows are `.cmd` files beside the scripts,** because that is the form of every tool npm installs there, and it is exactly what the product's own module must be able to start.
- **Ending the process tree** uses the system's own way on each side: a process group on Linux and macOS, `taskkill` with its tree option on Windows. To confirm by running; this design is corrected if it differs.
- **Help text is not enough,** so the signed-out calls are also run. The study's own trial command had used a flag that exists and behaves differently.
- **A weekly failure is a finding, not a broken build.** It opens nothing by itself; the run's page is where it is read.

## Run on

To be run on all three systems in continuous integration; that is the point of the change. What is found on Windows and macOS is written into `docs/research/testing-command-loop.md` under its "not tried" list, and into this design.

## Tests deferred

- Signed-in answers and the provisioning layer (spec 12.2): `add-test-sandbox`.
- The fresh-copy check of the template on Windows and macOS: decided in task 3.3 once the first run shows what a job costs.
