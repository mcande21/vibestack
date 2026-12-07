# Design: create-plumbwell makes a running app

## Relies on

- `docs/conventions.md`, sections 2 (pure centre, thin edge; one module runs other programs), 3 (one source for anything copied), 4 (commands) and 5 (outside services). It proposes no change to them.
- Decision records 0003 and 0004.
- Product specification, sections 4.1, 5.1, 5.2 and 9.3.
- The contract in `openspec/changes/add-runtime-cli/design.md`.

## The contract other changes rely on

**Command.** `create-plumbwell [name]` with these flags:

| Flag | Meaning |
|---|---|
| `--json` | One JSON document on standard output |
| `--here` | Scaffold into the current folder, which must be empty apart from Git's own folder. A repository already there is used, not replaced |
| `--no-install` | Copy and commit, do not install |
| `--help`, `--version` | As before |

**The name.** Several words are one name. What is typed gives two forms: the folder and package name (lower case, letters, digits and hyphens; it starts with a letter and has at most 50 characters) and the name the app shows. `My Shop` gives `my-shop` and "My Shop"; `my-shop` gives the same. With `--here` and no name, the folder's own name is used. With no name, a person at a terminal is asked, up to three times; with no terminal the command fails with `name_missing` and does not wait.

**Exit codes and results** are those of `add-runtime-cli`: `ok` 0, `failed` 1, `human_action_required` 10.

**The `ok` document:**

```json
{
  "status": "ok",
  "say": "Your app \"My App\" is ready in /abs/path/my-app. Next, in that folder, run: npx plumbwell setup",
  "path": "/abs/path/my-app",
  "name": "my-app",
  "installed": true,
  "committed": true,
  "next": "npx plumbwell setup"
}
```

`next` is run inside `path`. With `--no-install`, `installed` is `false` and `next` is `npm install`.

**Failure codes** (`code` in a `failed` result): `unknown_option`, `name_missing`, `name_invalid`, `folder_in_use`, `node_too_old`, `git_missing`, `install_failed`, `commit_failed`, and `internal_error` for a fault in the command itself. A missing Git identity is `human_action_required` with step `git_identity`, `then` the same command and `verify` `git config user.email`.

A `failed` result may carry three more keys. `url` is the install link, for `node_too_old` and `git_missing`. `missing` lists everything the machine lacks, each with `code`, `say` and `url`, in the order to fix it (Node.js, Git, Git's identity); `say` is the first. `detail` holds the last twenty lines the failed program printed, for `install_failed` and `commit_failed`; it is for the agent and is never the message.

**What is written.** The template's files; the app's name in four of them (`name` in `package.json` and in both places of `package-lock.json`, `APP_NAME` in `src/lib/app-config.ts`, the first heading of `README.md`); `.plumbwell/project.json` holding `template_version`, which is the version of `create-plumbwell` (spec 5.3); one commit, "Start the app from the Plumbwell template", on the branch `main` of a new repository, or on the current branch of the repository `--here` found. Nothing is written outside the target folder, nothing is pushed, and Git's settings are not changed.

**In a cloud agent (D22).** The scaffold goes where it is told; `add-assessment` does the telling. For a cloud session that is `--here` in the repository the session was opened on: the command takes a folder holding only Git's own folder, keeps that repository and commits into it.

## Choices

- **The contract is shared with `plumbwell` by a copied file with a check, not by importing.** Importing would make `npx create-plumbwell` fetch a second package on every first run, would turn `plumbwell` (a command with no `exports`) into a library with a public face to keep stable, and would tie the two packages' versions together before either is published. So `packages/plumbwell/src/result.ts` and `io.ts` are copied to `packages/create-plumbwell/src/contract/` by `pnpm --filter create-plumbwell contract:copy`, committed, and never edited there. A unit test (`test/contract.test.ts`) compares each copy with its original, so `pnpm check` fails when one is stale. The cost: a change to either original must run the copy command in the same pull request.
- **The template travels inside the package** as a folder named `template`, made by the package's build from `templates/default` and ignored by Git, never edited (conventions, section 3). Nothing under `packages` imports from `templates`; it is data. `pnpm --filter create-plumbwell template:check` says whether the copy is current; every build remakes it. The build fails when the template has lost a place for the app's name.
- **Five names are stored under another name inside the package** (`.gitignore`, `.npmignore`, `.npmrc`, `package.json`, `package-lock.json`, each with the prefix `_stored_`), because npm leaves them out of a package or reads them as its own instructions. The scaffold gives each its own name back.
- **What is left out of the copy:** `node_modules`, `.next`, `.git`, `.vercel`, `.DS_Store`, `coverage`, `next-env.d.ts`, any `.tsbuildinfo` file, and every `.env` file but `.env.example`. A link in the template stops the build.
- **Each step checks whether it is done** before doing it, from what is there and never from a stored flag (decision record 0004). Copied: `.plumbwell/project.json` exists; the copy writes it last, so a copy cut short is not taken for a finished one. Installed: `node_modules/.package-lock.json` exists, which npm writes when an install finishes. Committed: that marker file is in the repository's last commit. A folder that holds anything other than Git's own folder and has no marker is in use, and nothing is written.
- **The order is check, copy, install, commit.** A failed install leaves the files in place and no commit; the second run installs and commits without copying again.
- **Install is `npm install --no-audit --no-fund`**, with a limit of fifteen minutes. Git's steps have one minute each.
- **Prompts use Node's own `readline`**, with one reader for the whole run. No prompt library. The question is written to standard error.
- **The checks are pure functions** over values the edge reads (the version string, whether a program was found, Git's settings), so each message is unit-tested. The whole command is also tested against a stand-in machine that starts no program and writes no file.
- **On Windows, npm is started through a shell as one line**, because it is a `.cmd` file there; an argument that would need quoting is refused (`src/programs.ts`). Written from Node's documentation and not yet run on Windows.

## Run on

Linux, in this session, with Node.js 22.23.5, npm 10.9.9 and Git 2.43.0. The built package was packed with `npm pack`, installed into an empty scratch app outside the repository, and run by its installed name:

| Trial | Result |
|---|---|
| The packed archive | 92 files, all 40 of the template among them |
| `create-plumbwell "Corner Shop" --json`, input closed | Exit 0 in 12.4 s; one commit of 41 files; nothing left uncommitted after the install |
| The same command again | Exit 0 in 0.06 s; nothing copied, installed or committed |
| In the new app: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` | Each exit 0: 3.0 s, 3.2 s, 0.5 s, 5.7 s |
| `next start` in the new app | Ready in 0.1 s; the page answered 200 and showed "Corner Shop"; then stopped |
| No name, input closed | Exit 1, `name_missing`, at once |
| A folder with a file in it | Exit 1, `folder_in_use`; nothing written |
| Git with no identity, `--json` | Exit 10, step `git_identity`; nothing written |
| A registry that refuses connections, then the same command with the real one | Exit 1, `install_failed`, no commit; then exit 0 with one commit |
| `--here --no-install` in a folder holding only a new repository | Exit 0; one commit in that repository |
| At a terminal (made with `script`), no name, typing a bad name and then "Tea Room" | Asked twice; made `tea-room` showing "Tea Room" |
| At a terminal whose input ends | Exit 1, `name_missing`; did not wait |

Windows and macOS are P0 (spec 9.3) and are walked by hand until `add-test-harness` gives a way to run them; path separators, the `.cmd` path of `src/programs.ts` and `npx` shims are the known hazards. The stand-in machine in the tests joins paths with `/`, so those tests are for Linux and macOS.

## Tests deferred

- The template layer of the product specification, 12.2: scaffold to a scratch folder, install, type-check, lint and build, on three operating systems. It spawns processes, so it is not written now; `add-test-harness` takes it up. The packed-package trial above is the hand-run form of it.
- `src/programs.ts` starting a real program, its time limit, and `src/copy.ts` writing real files: both are edges, tried by hand above.
