# Research: a fast loop for the commands

Date: 4 December 2026. Status: research for the owner; nothing here is decided or built.

Every number below was measured today in a scratch folder outside the repository, on one Linux machine (4 cores, 15 GB of memory, an ext4 disk), with Node.js 22.23.5, pnpm 10.28.0 and npm 10.9.9. The trials ran against `packages/create-plumbwell` as it stands (it answers `--help` and `--version` only) and against a small trial command written for the purpose, which models one step of `plumbwell setup`. Nothing was signed in to, no account was made and no key was used. Windows and macOS were not available; section 6 says what that leaves unknown. No trial code is in the repository.

## Conclusion

1. **A fast loop for the commands is cheap.** The whole of it, as tried, is about 3 seconds on top of a build: 20 tests in 2.3 seconds, and a packed-package trial in 0.55 seconds.
2. **Use the boundary in the code as the main stand-in, fed by recorded answers.** It needs no child process, so it stays inside the unit tests and `pnpm check`. Eight such tests cost 0.2 seconds.
3. **Add a second, small layer outside `pnpm check`** that runs the built command as an agent does: no terminal, a time limit, stand-in programs first on the path, and the packed package installed in a scratch app. This layer caught five packaging faults out of five that the unit tests all passed.
4. **Recorded web answers are not needed yet.** The commands drive Supabase, Vercel and GitHub through their command-line tools, so the boundary to stand in for is "run a program", not "make a web request". If a command later makes a web request of its own, pass the function in at the same boundary.
5. **Pin the contract twice:** a published shape (a JSON Schema file the skills also read) for the keys and exit codes, and stored output for the wording. Each caught a change the other missed.
6. **No stand-in catches a real tool changing.** Two cheap checks that need no account close part of that gap: check every flag we pass against the pinned tool's own `--help` (2.3 seconds for six calls), and record the tools' signed-out answers for real. Signed-in answers need an account; that belongs to the cloud sandbox research.
7. **A scratch app for a test takes 2 milliseconds without an install**, and 0.1 seconds or less with a ready-made `node_modules` shared by link. A real `npm ci` from a warm store is 8 to 9 seconds, too slow for every test; it is run once to make the ready-made app.
8. **Windows and macOS: run the outside layer there on pull requests that touch the commands or the template, and weekly.** Not on every commit. A macOS minute costs about ten times a Linux minute.

### Recommendation in one table

| Layer | What it holds | Runs | Measured |
|---|---|---|---|
| Unit, inside `pnpm check` | Logic with fakes at the boundary, fed by recorded answers; the published shape; stored output | Every commit | 8 tests, 0.2 s of test time, 0.6 s as its own run |
| Command loop, one new command (suggested: `pnpm test:commands`) | The built command with no terminal and a time limit; stand-in programs on the path; the packed package in a scratch app | On demand while building; every pull request on Linux; Windows and macOS as in point 8 | About 3 s after a build |
| Tool check, a second new command (suggested: `pnpm test:tools`) | Our flags against the real tools' `--help`; their signed-out answers | When a pinned tool version changes, and weekly | 2.3 s, after a one-time install of 17.5 s and 364 MB |

What it costs: two development-only libraries (a JSON Schema checker; optionally a package linter), a folder of recordings, about 150 lines of helper code. What it rules out: unit tests that start a process (they stay forbidden), recordings made by hand without a scrub, and any stand-in that answers when it has no recording.

## 1. A scratch app in seconds

**Answer.** Copy the template's files and do not install: 2 milliseconds. When a test needs `node_modules`, make one ready-made app once and give each test its own copy of the source with `node_modules` linked: 0.1 seconds or less. Install for real only to make the ready-made app, and in the test that proves the install itself.

**What was tried.** A throwaway app of two pages with Next.js 16.5.0, React 19.3.1, two Supabase libraries and TypeScript: 43 packages, 12,298 files, 413 MB installed. A generated app uses npm (open question D12), so npm was measured first.

| Way | Time | Note |
|---|---|---|
| Source only, no install (`cp`) | 0.002 to 0.009 s | Ten runs |
| Source only, Node's own `fs.cp` | 1.6 ms median | Ten runs; works on all three systems |
| `git init` and a first commit of the source | 0.014 to 0.020 s | Three runs |
| `npm install`, empty store | 12.4 s | Once |
| `npm ci`, warm store | 7.9, 7.9, 8.8 s | The fastest warm install with npm |
| `npm ci --offline`, warm store | 8.7, 9.3, 9.4 s | No faster; it only removes the network |
| `npm ci --prefer-offline` | 9.5 to 10.1 s | No faster |
| `pnpm install --offline --frozen-lockfile`, warm store | 1.0, 1.2, 1.6 s | Eight times faster than npm, but it is not what a person's app uses |
| Ready-made app, full copy (`cp -r`) | 0.5 to 1.9 s | 413 MB written each time |
| Ready-made app, full copy with Node's `fs.cp` | 9.6 s | Slower than installing; do not use |
| Ready-made app, copy by hard links (`cp -al`) | 0.09 to 0.13 s | Linux and macOS only; see the warning |
| Source copied, `node_modules` linked to the ready-made one | 1.5 ms median | `next build` passed in the linked copy (4.5 s) |

**Warnings found.**

- A copy by hard links or by one link shares its files with the ready-made app. A test that writes inside `node_modules` changes it for every later test. The ready-made app must be treated as read-only, and remade when the template's lock file changes.
- Copy-on-write copying (`cp --reflink`) is refused by this disk type. It may work on macOS; not tried.
- pnpm's speed is real but a pnpm-made `node_modules` is laid out differently from the npm one a person gets. Use it only where the layout does not matter.

**Not tried.** The same on Windows (a directory link there is a "junction"; the trial code asks for one, but it has not run on Windows) and on macOS.

## 2. Standing in for GitHub, Supabase and Vercel

**Answer.** Use all of the first, a little of the second, none of the third for now.

| Way | Child process? | Where it can run | What it catches | What it misses |
|---|---|---|---|---|
| A boundary in the code; the test passes in recorded answers | No | Unit tests, inside `pnpm check` | Every decision the command makes from a tool's answer; the exact arguments it asks to run | Faults in the thin layer that really runs a program: the path, quoting, a tool that is missing |
| Stand-in programs first on the path | Yes | The command loop, outside `pnpm check` | The above, plus the real spawning, the real exit code, real output streams, a missing tool | Whether the real tool still behaves as recorded |
| Recorded web answers | No, but it replaces Node's network layer for the whole process | Unit tests | Requests the code makes itself | Everything done through a command-line tool, which is all of it today |

Only the first keeps the unit tests free of child processes. The second catches the most real faults of the three, because it runs the real code path end to end. Neither can tell that a tool has changed; see "The gap" below.

**What was tried.**

- *Boundary.* The trial command takes its edge as a parameter: `runProgram`, `fetchJson`, `isInteractive`, `ask`. This is the shape `docs/conventions.md` (sections 2 and 5) already asks for. A fake edge reads a recording and answers from it. Three tests, 6 ms of test time. The fake's `ask` throws if called, and its `fetchJson` throws unless a test supplies one, so a test fails if the command prompts or reaches the network.
- *Stand-in programs.* One small script answers as `supabase`, `vercel` or `gh` from the same recording file the fake reads, writes each call to a log the test can read, and exits 97 with "no recorded answer" when it has none (it fails closed). Three tests through the built command, 0.29 s. A test with an empty path showed the command reports a missing tool as a plain failure.
- *Recorded web answers.* Three trials with undici 8.14.1 (Node 22.23.5 carries its own undici 6.29.1; the two worked together):
  1. A fetch function passed in at the boundary: no library, 1 ms.
  2. `MockAgent` with `disableNetConnect()`: answered Node's own `fetch` and refused an address with no recording.
  3. `SnapshotAgent`: recorded an exchange with a local server, then played it back with the server stopped.

**What the recording trial showed about secrets.** `excludeHeaders` kept the authorisation header and the response cookie out of the file. But the response body is stored whole, encoded as base64, and a made-up email address in it went straight into the file where a text scan cannot see it. The scrub-and-check trial below found four leaks in the plain text and none in the same text as base64. Also, playback failed until the excluded header was added to `ignoreHeaders` too. So this recorder is not safe for answers from a real account without a scrub of the decoded body.

**One place for recordings.** The fake and the stand-in programs read the same files: one JSON file per situation ("signed out", "two projects"), each holding the tool, its version, the date, and a list of arguments with the exit code and output they produce. A recording is refreshed once and both layers follow.

**Refreshing recordings without a secret reaching the repository.** Tried as a small script:

1. A recorder runs the real tool, and passes what it printed through a scrub before anything is written: the home folder and the user name of the machine, email addresses, token-shaped strings, keys by their prefix, project, team and organisation identifiers, and identifiers of the common fixed shape, each replaced by a placeholder such as `<project-ref>`.
2. A gate re-reads every recording with the same patterns and fails if any still matches. The gate is pure logic, so it can be a unit test inside `pnpm check`.
3. The secret scan in continuous integration stays as the third net.

On a made-up signed-in answer (built from parts at run time) the scrub removed all four leaks and left the shape intact. Two real signed-out answers were recorded this way in 0.6 and 0.4 seconds with nothing to scrub.

Two cautions from the trial. A tool can print differently when it detects that an agent is running it: the Vercel tool added a line of hint markup for the agent to its error output. Recordings should be made in a plain shell, and the scrub should drop such lines. And a hand-written recording must say so in the file, as the trial's did, so nobody takes it for the tool's real answer.

**The gap, and two checks that need no account.**

- *Flags.* A script asked the pinned real tools (Supabase 3.5.0, Vercel 68.6.0) for the `--help` of each subcommand we call and looked for each flag we pass. Six calls, 2.3 seconds; it reported a made-up flag as missing and found the real ones. The tools took 17.5 seconds to install and 364 MB. They start in about 0.5 s (Supabase) and 0.15 s (Vercel).
- *Signed-out answers.* Run for real with no account: `supabase projects list` exits 1 with "Access token not provided"; `vercel whoami` exits 1; `gh auth status` exits 1. These are the answers the first step of set-up must recognise, and they can be recorded by anyone.

The flag check is not enough alone, and the trial shows why. The Supabase tool has both `--output` and `--output-format`. Both exist, so a flag check passes either. But with `--output json` the signed-out error came back as plain text, and with `--output-format json` it came back as a JSON document with an error code. Only running the real tool shows that. The trial command had used the wrong one.

**Not tried.** Signed-in answers (they need an account: `research-test-cloud-sandbox`). The libraries msw 3.0.8 and nock 15.0.7 were looked up but not tried, since nothing needs web recordings yet.

## 3. Holding the contract still

**Answer.** Both, because they catch different changes.

- **A published shape**: one JSON Schema file for what `--json` prints (the three values of `status`, the keys of each, which are required, and no extra keys in the human-action payload), shipped inside the `plumbwell` package so the skills read the same file. A test checks every result the command can produce against it, and checks that each `status` goes with its exit code (0, 1, 10).
- **Stored output**: the exact JSON for each recorded situation, and the exact `--help` text, kept as files beside the tests and compared on every run.

**What was tried.** A schema written from the specification's section 5.2, checked with ajv 8.20.0 (JSON Schema draft 2020-12), and Vitest 5.1.2 file snapshots (`toMatchFileSnapshot`). Five tests, 5 ms of test time; loading ajv is most of the 0.2 s the file takes. Then four deliberate changes, run as continuous integration would run them:

| Change made | The shape | Stored output |
|---|---|---|
| A key renamed (`say` to `message`) | **Fails** | Fails |
| A sentence reworded | Passes | **Fails** |
| Exit code 10 changed to 2 | **Fails** (the status-to-code check) | Passes |
| A stored file deleted | Passes | **Fails** |

The example payload in the specification (section 5.2) was read straight from the document by a test and fits the shape, so the specification and the code cannot drift apart unseen.

**How a change is seen.** Vitest's documentation says that with `CI` set it never writes a snapshot, and a missing, different or unused one fails the run; the trial confirmed the missing and different cases. On a developer's machine a new snapshot is written without asking and a different one fails until someone runs `vitest -u`. So a changed contract always shows as a changed file in the pull request. A reworded sentence is then a one-line diff the owner can read, which suits the specification's wish to fix wording in one place.

**Cost.** One development-only library (ajv). Not a runtime dependency: the command does not need to check its own output at run time.

**Not tried.** Generating the TypeScript type from the schema, or the schema from a type. Whether skills in practice read a schema file was not tried; that is a question for the agent-runs research.

## 4. No terminal

**Answer.** Start the built command with its input not a terminal and with a time limit that kills it. Do it two ways, because they fail differently: input closed, and input open but silent. Assert three things: it was not killed by the limit, the exit code is one of 0, 1 or 10, and standard output is one JSON document. Keep the same promise in the unit tests with a fake `ask` that throws.

**What was tried.** Node's `spawn` with `timeout` and `killSignal` (Node 22 documentation), no extra library.

| Case | What happened | Time |
|---|---|---|
| `create-plumbwell --help`, input closed | Exit 0 | 28 ms |
| `create-plumbwell` with no arguments, input open and silent | Exit 1 | 30 ms |
| Trial command needing a name, input closed | Exit 1 with a JSON result | 54 ms |
| The same, input open and silent | Exit 1 with a JSON result | 62 ms |
| Fault: prompts without checking, input closed | **Exit 13, empty output, no hang** | 60 ms |
| Fault: prompts without checking, input open and silent | **Hangs; killed at the 1.5 s limit** | 1,506 ms |

The two faults are the finding. With input closed, a command that prompts does not hang: Node ends it with exit code 13 and prints nothing, which an agent cannot read. A test that only looks for a hang would pass it. With input open and silent, which is how many agent tools run a command, it hangs for ever. So both cases are needed, and "exit code is 0, 1 or 10" must be asserted, not just "it ended".

Starting the real command costs 24 to 35 ms (20 runs, median 28 ms), so dozens of such tests fit in a few seconds. Only a test that proves a hang costs its full time limit; keep that limit short and keep one such test.

With a real terminal, made with the `script` program on Linux, the trial command did prompt and took the typed answer, so the check for a terminal works both ways.

**Not tried.** A terminal on Windows or macOS (`script` differs on macOS and does not exist on Windows). A library that makes a terminal on all three (node-pty 1.1.0) needs a compiler at install, so it was left out.

## 5. The built package, not the source

**Answer.** Build, pack, install the tarball into an empty scratch app with npm, and run the installed command with no terminal. About half a second. Run the command by its installed name, not by a path into the package, or a wrong entry point is not caught.

**What was tried.**

| Step | Time |
|---|---|
| `pnpm pack --pack-destination <scratch>` | 0.33 s |
| `npm pack --dry-run --json`, to list the files only | 0.28 s |
| `npm install <tarball>` into an empty app, offline | 0.23 to 0.27 s |
| Run the installed `create-plumbwell --version` | 0.04 s |
| `npm exec --package=<tarball>` from an empty folder, as `npx` does | 0.44 s |
| The whole trial as one script, per run | 0.51 to 0.62 s |

Packing wrote nothing into the repository. Today's package packs to ten files and runs.

Then five faults were put, one at a time, into copies of the package:

| Fault | Unit tests | publint 0.3.25 | Packed and run |
|---|---|---|---|
| `files` names the wrong folder | Pass | Passes | **Caught**: module not found |
| `bin` points at a file that does not exist | Pass | **Caught** | **Caught**: command not found |
| The entry file has no first line naming Node | Pass | **Caught** | **Caught**: exit 2 |
| The code reads a file that is not in `files` (as the template will be) | Pass | Passes | **Caught**: no such file |
| The code imports a library that is not in `dependencies` | Pass | Passes | **Caught**: package not found |

The unit tests passed all five. The linter caught two. The packed run caught five. One detail explains the first row: npm always packs the file named in `bin` even when `files` leaves it out (npm's `package.json` documentation), so the entry point arrives and then cannot find the rest.

The fourth row is the one that will matter soonest. `create-plumbwell` must carry the template, and `templates/default` is outside the package folder. Whatever copies it in at build time is exactly what this trial checks.

**Not tried.** Windows, where npm installs a `.cmd` file in place of a link; see section 6.

## 6. Three operating systems

**Answer.** The cheapest way is a matrix job on GitHub's own runners that runs the one command for the command loop on Windows and macOS, started only when a pull request touches `packages` or `templates`, once a week, and by hand. Linux runs it on every pull request. Prefer Windows when only one can be afforded: it is where the specification (section 9.3) expects the faults, and it costs a sixth of macOS.

**Nothing here was run on Windows or macOS.** No such machine was available, and a run in continuous integration needs a push, which this research may not make. What follows is from documentation and from reading the trial code.

**Prices, checked today.** GitHub bills each runner type by the minute, with no multiplier: Linux 2-core $0.006, Windows 2-core $0.010, macOS $0.062, and a 1-core Linux runner at $0.002. A private repository on the Free plan has $12 of use included each month; public repositories do not pay for standard runners. `windows-latest` is Windows Server 2025 and `macos-latest` is macOS 26 on Apple hardware.

**Estimate, not measured.** Each job is mostly set-up (check out, install Node and pnpm, install packages); the loop itself is seconds. At two billed minutes a job: Linux $0.012, Windows $0.020, macOS $0.124. All three on every push would be about $0.16 a time, four fifths of it macOS, and about 75 pushes would use the month's included amount. Windows on the pull requests that matter plus all three weekly is a small fraction of that.

**What the trials say will differ on Windows.** Each is a reason the loop must really run there before a release:

- Tools installed by npm, and the stand-in programs, are `.cmd` files there. Node's documentation says a `.cmd` file cannot be started directly; it needs the `shell` option. And since Node 22.15, passing a list of arguments together with `shell` is deprecated. So the one module that runs programs needs a Windows path of its own, with its own quoting. This is the "shell quoting" hazard the specification names, and it sits in the product, not only in the tests.
- The trial's stand-ins have `.cmd` twins, written but never run.
- Killing a command at the time limit kills only the first process. Through a `.cmd` file the real program is a grandchild and may live on.
- Hard-link copies made with `cp -al` do not exist there; a directory junction is the equivalent of the linked `node_modules`.
- The path separator and the path list separator differ; the trial code uses Node's own constants for both.

**How often.** Windows and macOS: on pull requests that touch the commands or the template, weekly, and before any release. Every commit is not worth it while nothing is published.

## 7. Time

**Today.** `pnpm check` takes 5.6 to 6.0 seconds (two runs). Its steps alone: lint 0.6, type-check 1.0, tests 1.1, guides check 0.4, roadmap check 0.4, OpenSpec validation 0.8, build 0.8.

| Option | Adds | Inside `pnpm check`? |
|---|---|---|
| Boundary tests fed by recordings | About 6 ms of test time for 3 tests | Yes |
| Contract: shape and stored output | About 0.2 s, nearly all of it loading the schema checker once | Yes |
| The gate that re-reads recordings for leaks | Milliseconds (pure text matching) | Yes |
| Stand-in programs on the path | 0.29 s for 3 tests | No: it starts processes |
| No terminal | 0.25 s for 5 tests, plus the full time limit for the one hang test (1.5 s in the trial) | No |
| Packed package in a scratch app | 0.55 s, after a build | No |
| Recorded web answers (if ever needed) | 0.05 s for 3 tests | Yes |
| Flag check against the real tools | 2.3 s, after a one-time 17.5 s install | No: it needs the tools and, to install them, the network |
| A real `npm ci` of a scratch app | 8 to 9 s warm | No |

Everything suggested for inside `pnpm check` adds about a quarter of a second. `pnpm check` would stay near 6 seconds.

**Outside it, one command.** Suggested name `pnpm test:commands`: build, then a second Vitest project (Vitest's `projects` setting and `--project` flag, from its documentation) holding the tests that start processes, then the packed-package trial. All 20 trial tests together ran in 2.2 to 2.5 seconds; with the build and the pack, about 3.5 seconds. Continuous integration runs it on Linux as its own step on every pull request.

The tool check is a second command, suggested `pnpm test:tools`, run when a pinned tool version changes and weekly.

## What could not be tried, and why

| Not tried | Why |
|---|---|
| Anything on Windows or macOS | No such machine; no push allowed, so no run in continuous integration |
| Signed-in answers from Supabase, Vercel or GitHub | Needs an account; this research signs in to nothing |
| The real scaffold and set-up commands | Not built yet. The trial command models one step of set-up |
| The real template | Being built now by another change; a throwaway app stood in |
| Costs of the matrix job in practice | An estimate from the price list; whether part-minutes round up was not checked |
| msw, nock, node-pty | Looked up, not needed by the recommendation |
| The repository's secret scan on a recording | The scanner is not installed on this machine; a pattern gate was tried in its place |
| The cost of the tests inside the repository's own `pnpm check` | No test may be added by this research; the figures are from the scratch copy, on the same machine and the same Vitest version |

## Versions and where each fact was checked

All on 4 December 2026.

| Fact | Checked in |
|---|---|
| Vitest 5.1.2: `toMatchFileSnapshot`; snapshots are not written when `CI` is set; `projects` and `--project` | Vitest documentation, `docs/guide/snapshot.md`, `docs/config/update.md`, `docs/guide/projects.md` (current pages; none are indexed for 5.1.2 exactly), and run |
| undici 8.14.1: `MockAgent`, `disableNetConnect`, `SnapshotAgent` modes, `excludeHeaders`, `ignoreHeaders` | undici documentation, `docs/docs/api/MockAgent.md` and `SnapshotAgent.md`, and run |
| Node.js 22: `spawn` options `timeout`, `killSignal`, `shell`; `.cmd` files on Windows | <https://nodejs.org/docs/latest-v22.x/api/child_process.html> |
| pnpm 10.28.0: `pack --pack-destination`; `install --offline`, `--frozen-lockfile`, `--ignore-workspace` | <https://github.com/pnpm/pnpm.io> (`docs/cli/pack.md`, `docs/cli/install.md`), and run |
| npm 10.9.9: `pack --dry-run --json`; files always packed; what `bin` needs | <https://docs.npmjs.com/cli/v10/commands/npm-pack> · <https://docs.npmjs.com/cli/v10/configuring-npm/package-json>, and run |
| Supabase command-line tool 3.5.0: `projects list`, `--output-format`, the signed-out answer | The tool's own `--help`, and run with no account |
| Vercel command-line tool 68.6.0: `whoami --json`, `link` flags, the signed-out answer | The tool's own `--help`, and run with no account |
| GitHub command-line tool 2.89.0: `auth status` signed out | Run with no account |
| ajv 8.20.0, publint 0.3.25 | Run |
| GitHub runner prices and the included amount | <https://docs.github.com/en/billing/reference/actions-runner-pricing> · <https://docs.github.com/en/billing/concepts/product-billing/github-actions> |
| GitHub runner labels and sizes | <https://docs.github.com/en/actions/reference/runners/github-hosted-runners> |

## Proposed edits

This research edited only this document and its own task list. These are the edits it proposes to files it may not change.

### Product specification, section 15 (sources)

Add these rows:

| Topic | Source |
| --- | --- |
| Stored output in tests; not written in continuous integration; test projects | <https://github.com/vitest-dev/vitest> (`docs/guide/snapshot.md`, `docs/config/update.md`, `docs/guide/projects.md`), Vitest 5.1.2, run 4 December 2026 |
| Running a program with a time limit; `.cmd` files on Windows need a shell | <https://nodejs.org/docs/latest-v22.x/api/child_process.html> |
| What npm always packs; what a `bin` file needs | <https://docs.npmjs.com/cli/v10/configuring-npm/package-json> · `npm pack --dry-run --json`, npm 10.9.9 |
| Supabase and Vercel tools' signed-out answers and exit codes | `supabase projects list --output-format json` (3.5.0) and `vercel whoami --json` (68.6.0), run with no account, 4 December 2026 |
| Prices of GitHub's runners by operating system | <https://docs.github.com/en/billing/reference/actions-runner-pricing> · <https://docs.github.com/en/billing/concepts/product-billing/github-actions> |

Also in the specification, for the owner to consider (not a correction of fact): section 12.2 puts the template layer on macOS, Windows and Linux on every commit. At today's prices a macOS minute costs about ten times a Linux minute. This research suggests "every pull request that touches the commands or the template, and weekly" for the two dearer systems.

### `docs/build/open-questions.md`

Add these rows, with the next free numbers:

| Question | Why it matters | Default if unanswered |
|---|---|---|
| May tests that start a process (the command loop, about 3 seconds) join `pnpm check`, or do they stay behind their own command? | The root guide forbids child processes in unit tests; the loop is fast enough to join, but it is a change of rule | They stay out. One command, `pnpm test:commands`, run on demand and as its own step in continuous integration |
| How often do Windows and macOS run the command loop? | A macOS minute costs about ten times a Linux minute, and the repository is private | Windows on pull requests that touch `packages` or `templates`; all three weekly and before a release |
| May two development-only libraries be added for the harness: a JSON Schema checker (ajv) and a package linter (publint)? | The root guide says add a library only when a change needs it | The schema checker yes, when `add-test-harness` is built. The linter no: the packed run caught everything it caught and more |
| Is the shape of `--json` output published as a JSON Schema file inside the `plumbwell` package, for skills to read? | It makes the shape a promise to every agent, costly to change later | Yes, one file, with a version number in its name |
| Who refreshes recordings of signed-in answers, and from which account? | A recording made from a real account can carry an identifier | Nobody until `research-test-cloud-sandbox` is ruled on. Until then only signed-out answers are recorded for real; signed-in ones are written by hand and marked so |

### Other changes

- **`research-test-architecture`** (proposal, "What is shared" and "One command for each layer"): its design can take as given that the fake at the boundary and the stand-in programs read one folder of recordings in one format; that the command loop is one command of about 3 seconds; and that a third, rarer command checks our flags against the real tools. No dependency changes, so `docs/build/roadmap.json` needs no edit.
- **`add-test-harness`** (tasks, when they are rewritten): include the two no-terminal cases (input closed, input open and silent) with the assertion that the exit code is 0, 1 or 10; the packed-package trial run by the installed command name; the leak gate over recordings as a unit test; and the Windows twins of the stand-in programs.
- **`add-runtime-cli`** and **`add-scaffold-command`** (design): three findings bear on the product itself, not only on its tests.
  1. The module that runs other programs needs a Windows path for `.cmd` files, without passing an argument list together with the `shell` option (deprecated since Node 22.15).
  2. A prompt reached with input closed ends the command with exit code 13 and no output. Every prompt must sit behind the check for a terminal, and the top level should turn "ended without a result" into exit 1 with a result.
  3. Ask the Supabase tool for JSON with `--output-format json`, not `--output json`: only the first makes errors come back as JSON.
- **`add-scaffold-command`**: the template must be copied inside the package folder and named in `files` before packing; the packed-package trial is the check for it.
- **`packages/create-plumbwell/src/cli.ts`**: its "not implemented yet" message names `docs/product-spec.md`, a path that does not exist (the specification is `docs/spec/01-product-specification.md`), and a person's app would not have either. `add-scaffold-command` replaces the message; noted so it is not copied.
