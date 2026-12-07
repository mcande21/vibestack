# Research: how Plumbwell is tested, layer by layer

Date: 7 December 2026. Status: a design for the owner. Nothing here is built, and nothing here is in force until the owner accepts decision record 0012 (question D49). Change: `openspec/changes/research-test-architecture`.

This document draws one design from four studies: `testing-command-loop.md`, `testing-app-loop.md`, `testing-cloud-sandbox.md` and `testing-agent-runs.md`, all in this folder. It adds no measurement of its own except the time of `pnpm check` today. Every other time is quoted from the study named beside it, and says whether that study tried it or estimated it. It keeps to the owner's rulings of 7 December 2026 (D25, D42 to D48 in `docs/build/decisions.md`) and reopens none of them.

## Conclusion

1. **Eight layers, cheapest first.** Checks of the files, unit tests of pure logic, the command loop, the template loop, the tool check, the sandbox of real services, agent runs, and a person walking a journey. Each proves something the one before cannot.
2. **`pnpm check` holds the first two layers and nothing else.** It takes about 7 seconds today. Everything this design adds to it is reading text or calling pure functions, about half a second in all. It stays under a limit of 20 seconds.
3. **Every other layer has one command of its own**, outside `pnpm check`: `pnpm test:commands` (about 3.5 seconds), `pnpm test:template` (about 13 seconds), `pnpm test:tools`, `pnpm test:sandbox` and `pnpm test:agents`. A directory's guide names the one or two an agent should run there.
4. **Three things are built once and shared by every layer**: one folder of recorded answers, one maker of scratch apps, and one way to build a key-shaped value at run time. They live in `scripts/harness/`. Code that can delete anything on a real service lives apart, in `scripts/sandbox/`.
5. **It costs six sessions to build and nothing each month to run** under today's rulings. Continuous integration is estimated at 3 to 4 US dollars a month, inside the 12 dollars GitHub includes. The only money is the one agent trial the owner has already approved, capped at five dollars (D47).
6. **Build the command loop first.** It is the cheapest layer with the largest catch: in the study it found five packaging faults out of five that the unit tests all passed. Four of the six changes can be built with no account and no key. The sandbox and the agent runs wait on the owner, as ruled.
7. **The harness is six changes, not one.** `add-test-harness` becomes the first slice, and five more follow it (section 8).

**The one ruling needed:** accept, change or refuse decision record 0012, "How Plumbwell is tested" (D49). Until then the root guide's "Testing, for now" stands and `add-test-harness` does not start.

## 1. Where the studies disagree, and where they would build the same thing twice

Different tools for the same job:

| Job | What the studies said | This design |
|---|---|---|
| Standing in for Supabase, Vercel and GitHub | The command study: a fake at the boundary in the code, and stand-in programs on the path. The agent study: "a stand-in `plumbwell` command with recorded answers" | One folder of recordings. The fake, the stand-in programs and the agent runs' step cases all read it |
| A real Supabase project for signed-in pages | The app study: one shared development project. The sandbox study: a standing pair kept at "databases migrated" | The sandbox's standing pair is that project. There is no second one (D46: no shared project) |
| The form of an access-rule test | The app study tried Vitest tests that send SQL, and pgTAP files, and preferred pgTAP | pgTAP files, run in the in-process Postgres. They are the template's own tests (D25), not the harness's |
| Installing a scratch app | The command study: pnpm is eight times faster than npm. The app study: `npm ci` in place | npm, because a generated app uses npm (D12). Installed once, in place, and shared by a link |
| The test runner | The command and app studies: Vitest, with a second project for tests that start a process. The agent study: a small runner of our own | Both. Vitest for everything a program can assert in seconds; our own runner only for agent runs (D48) |
| Checking a skill's file | The agent study: a new static check. The repository already has checks of the same kind for guides and rule files | One more check beside those two, with the same shape: pure rules, a thin script, part of `pnpm check` |
| A browser | The app study used one that was already present. The agent study needs none | Never installed by the harness and never required (decision record 0011). No layer depends on it |
| Joining `pnpm check` | The app study proposed that the template's checks join (about 7 seconds). The command study kept its loop out | Both stay out, each behind its own command (D42) |

The same fixture, built more than once if nobody plans it:

| Fixture | Wanted by | Built once as |
|---|---|---|
| A scratch copy of the template | The command loop (the packed package), the fresh-copy check that exists today, the sandbox (an app pointed at the standing set), agent runs (a folder made new for each run) | The scratch-app maker, section 6 |
| Recorded answers of the outside tools | Unit tests, the command loop, agent step cases; refreshed from the tool check (signed out) and the sandbox (signed in) | The recordings folder, section 6 |
| A made-up secret | Unit tests of hiding, the scrub of recordings, the planted secrets of agent runs | One helper that builds it from parts at run time |
| The stand-in for what a Supabase project provides (roles, `auth.uid()`) | The template's in-process access-rule tests; agent journeys with a local database | The template's own file, since it ships with the app. The harness reads it and never copies it |
| The scrub that strips identifiers | Recordings from the tool check, recordings from the sandbox, agent transcripts kept as examples | One pure function and one gate |

## 2. The layers

"Tried" and "estimate" say which the source study did.

| # | Layer | Proves | Cannot prove | Needs | May take |
|---|---|---|---|---|---|
| 1 | **Checks of the files**: lint, type-check, guides, rule files, roadmap, OpenSpec; to come: skill files, the leak gate over recordings, the rule that nothing shipped names a delete call | A file has its required shape, names only things that exist, and holds no secret | That anything works when run | Nothing but an install | Inside the 20 seconds of `pnpm check` |
| 2 | **Unit tests of pure logic**, with fakes at the boundary fed by recordings; the published shape of `--json` output and stored output | Every decision a command makes from a tool's answer; the exact arguments it asks to run; the keys, exit codes and wording it promises | Faults in the thin layer that really runs a program; a tool that has changed | Nothing: no network, account, child process or browser | The same 20 seconds |
| 3 | **Command loop** | The built command runs as an agent runs it: no terminal, a time limit, real exit codes, a missing tool; the packed package installs and starts by its installed name | Whether the real tools still answer as recorded; anything on Windows or macOS until it is run there | A build. Stand-in programs. No network | 10 seconds (tried: about 3.5 with the build and the pack) |
| 4 | **Template loop**: the template in place, with its own type-check, lint, unit tests, in-process access-rule tests and build. Its before-merge form is the fresh-copy check that exists today | The app starts, type-checks, lints and builds with no setting present; the access rules hold for a stranger, a member and an admin; a fresh copy is clean | Sign-in; that the Data API returns the same rows; how a page looks | An install of the template, once in a session (tried: 10 to 16 seconds). The fresh copy needs the network | 30 seconds in place (tried: about 13). 2 minutes for the fresh copy (tried: about 40 seconds to a minute) |
| 5 | **Tool check** | Every flag we pass exists in the pinned real tools; their signed-out answers are as recorded | Signed-in answers | The pinned tools installed (tried: 17.5 seconds and 364 MB, once) | 10 seconds (tried: 2.3) |
| 6 | **Sandbox of real services** | One step of set-up, or all of it, against real GitHub, Supabase and Vercel; sign-in and signed-in pages through the real Data API; signed-in recordings | Anything a person does in a browser: making an account, the first sign-in, installing the GitHub App | The owner's sandbox accounts and three scoped keys (D46). One run at a time | 5 minutes a step, 20 minutes a full run (estimates: 1 to 4, and 12 to 20) |
| 7 | **Agent runs**, in three sizes: routing, step, journey | What an agent does with the words we ship: the right skill loads, a step goes right, a journey completes. Reported as a rate over several runs | Safety. A rate never shows "no secret" or "no table without rules"; layers 1, 2 and 4 hold those | A capped key and the owner's leave (D47). Journeys also need layer 6 | 1 minute and about ten cents for routing; 5 minutes and about a dollar for a step; 45 minutes and several dollars for a journey (all estimates) |
| 8 | **A person walking a journey** | That a person who is not a developer gets through, and what they see | That it will happen again the same way | The owner, or people who match the persona | Hours. `verify-phase-1` is this layer |

Two rules cross every layer:

- **A layer that cannot run says so.** If a key, a tool or an install is missing, the command says in one plain sentence what is missing and exits 1. It never passes by doing nothing.
- **Facts decide, judgments advise.** In agent runs, a pass or fail comes only from facts read by code. A voice judgment by a second model is a number in the report and never fails a run (D48).

## 3. What runs when

| When | What runs | Time |
|---|---|---|
| **Before every commit**: `pnpm check` | Layers 1 and 2 | About 7 seconds; limit 20 |
| **On demand, while building** | The one command for the layer being worked on: `pnpm test:commands`, `pnpm test:template`, `pnpm test:tools`, one sandbox step, a routing run | Seconds for the first three; minutes for the last two |
| **Before a merge**, in continuous integration on the pull request | `pnpm check` and `pnpm test:commands` on Linux, always. The same loop on Windows when the pull request touches `packages` or `templates` (D43). `pnpm template:check` when it touches `templates` or `packages/create-plumbwell`. Step-size agent runs for a changed skill, only once the owner allows runs beyond the first trial | About 2 billed minutes a job, nearly all of it set-up (estimate) |
| **Weekly, on a schedule** | The command loop on Linux, Windows and macOS (D43), and `pnpm test:tools` | About 2 billed minutes a job (estimate) |
| **Before a release** | All three systems; a full sandbox run; journey-size agent runs in each supported agent; a person's walk | Hours |
| **Not yet** | A nightly sandbox run (D46). Any agent run beyond the first trial (D47) | |

### `pnpm check` stays well under a minute

| | Seconds | Source |
|---|---|---|
| `pnpm check` on 4 December 2026 | 4.0, and 5.6 to 6.0 | Tried, in two studies. Lint 0.6, type-check 1.0, tests 1.1, guides 0.4, roadmap 0.4, OpenSpec 0.8, build 0.8 |
| `pnpm check` on 7 December 2026, with the rule-file check added since | About 7 | Tried once for this document, on a machine where four other sessions were building; see the note below |
| Added: unit tests with fakes fed by recordings | 0.006 for three tests | Tried |
| Added: the shape of `--json` output and stored output | 0.2, nearly all of it loading the schema checker once | Tried |
| Added: the leak gate over recordings | Milliseconds | Tried |
| Added: the check of skill files, and the rule that nothing shipped names a delete call | About 0.4 each | Estimate: each reads text as the guides check does, which takes 0.4 |
| **After everything in this design** | **About 8** | |
| Kept out by D42 | The command loop (3.5), the template's checks (13), the fresh copy (40 to 60), the tool check (2.3 after an install) | Tried |

Note on today's figure: the one run for this document is reported in section 9, with what else was running at the time.

The limit this design proposes is 20 seconds. A change that would take `pnpm check` past it says so and asks the owner first. That leaves room for the build to grow as subcommands are added, and is still "well under a minute".

## 4. One command for each layer

| Layer | Command | Built by |
|---|---|---|
| 1 and 2 | `pnpm check`; one directory with `pnpm exec vitest run <directory>` | Exists. `add-test-harness` and `add-skill-checks` add to it |
| 3 | `pnpm test:commands` | `add-test-harness` |
| 4 | `pnpm test:template` in place; `pnpm template:check` for the fresh copy | `add-template-loop`; the second exists |
| 5 | `pnpm test:tools` | `add-test-systems` |
| 6 | `pnpm test:sandbox <step>`, or `--full` | `add-test-sandbox` |
| 7 | `pnpm test:agents --size routing`, `step` or `journey` | `add-agent-runs` |
| 8 | None. A written walk | `verify-phase-1` |

The names follow one pattern: `test:` and what is tested. The fresh-copy check keeps the name it already has, because guides and a script already use it.

What each directory guide's "Testing here" should point to. These edits are made by the change that builds each command, not by this research.

| Guide | Run every time | Run when |
|---|---|---|
| `packages/create-plumbwell` | Unit tests for the directory, then `pnpm test:commands` | `pnpm template:check` when how the template is carried or copied changes |
| `packages/plumbwell` | Unit tests for the directory, then `pnpm test:commands` | `pnpm test:tools` when a flag passed to an outside tool changes; one sandbox step when a set-up step changes, once the sandbox exists |
| `templates` | `pnpm test:template` | `pnpm template:check` before a merge |
| `skills` | `pnpm check` (the skill check is part of it) | A routing run when a description or the routing table changes; a step run when a skill's body changes; both only once the owner allows them |
| `library` | `pnpm check` (an entry is a skill, so the same check reads it) | Applied by hand to a scratch app, as today |
| `plugins` | `pnpm check` (the copies are compared with their source) | Installed by hand in its agent, as today |
| `conventions` | `pnpm conventions:check` and its unit tests, as today | |
| `scripts` | Unit tests for the directory | `pnpm test:commands` after a change to `scripts/harness`; the unit tests of the refusal rule after any change to `scripts/sandbox` |
| `docs`, `openspec` | Nothing new. Documents are not tested; `pnpm spec:validate` as today | |

## 5. What each layer may not do

- Layers 1 and 2 start no process, reach no network, need no account and open no browser. This is today's rule, unchanged.
- Layer 3 starts processes but reaches no network. A stand-in program that has no recording for what it is asked exits 97 and says so; it never invents an answer.
- Layers 3 to 5 sign in to nothing.
- Only layer 6 holds a key for a real service, and that key can see only the sandbox accounts. Only code in `scripts/sandbox/` may make, empty or delete anything there, through one function that refuses a resource without the sandbox mark.
- Only layer 7 spends money, under a cap set on the key itself, not only in our code.
- No layer makes an account, accepts terms or works around a human check. Those stay with layer 8.

## 6. What is shared, and where it lives

All of it is outside every package and every directory that ships. The `scripts` directory is already the home of code that belongs to no package, and already has a guide.

| Shared piece | Where | Used by |
|---|---|---|
| **Recordings**: one JSON file for each situation ("signed out", "two projects"), holding the tool, its version, the date, whether it was recorded or written by hand, and a list of arguments with the exit code and output each produces | `scripts/harness/recordings/` | Layer 2 (the fake at the boundary), layer 3 (the stand-in programs), layer 7 (step cases). Refreshed by layer 5 (signed out) and layer 6 (signed in) |
| **The scrub and the leak gate**: one pure function that replaces identifiers with placeholders before a recording is written, and one gate that re-reads every recording and fails on anything it would have replaced | `scripts/harness/` | The gate is a unit test in `pnpm check`. The scrub is used by whatever records |
| **The scratch-app maker**: copies the template's source to a new folder outside the repository (tried: 2 milliseconds), links `node_modules` from the template installed in place when a test needs one (tried: 2 milliseconds; a build passed in the linked copy), and can start a Git history (tried: 0.02 seconds) | `scripts/harness/` | Layers 3, 4, 6 and 7. The ready-made `node_modules` is the template's own, installed in place by `pnpm test:template`. It is read-only to every test |
| **The stand-in programs**: one small program that answers as `supabase`, `vercel` or `gh` from a recording and logs each call | `scripts/harness/stand-ins/` | Layer 3; layer 7's step cases |
| **A key-shaped value built at run time** | One helper in `scripts/harness/`; the copy in `packages/plumbwell/test/helpers.ts` becomes a call to it | Every layer that needs a made-up secret |
| **The sandbox's own code**: the mark, the one function that deletes, the check of whose key is held, the six named states | `scripts/sandbox/` | Layer 6 only. Nothing else may import it |
| **Agent cases**: requests, scripts of replies, expected facts, in the published case format | `scripts/agent-runs/` | Layer 7 only |

Tests of the command loop sit in the package they test, under `test`, with a name that marks them (`*.loop.test.ts`), so that a change to a command and its loop test are in one place. The root Vitest setting gains a second project that runs only those, and the first project leaves them out.

No model name is written into any document. The pins of agent runs live in the runner's settings.

## 7. What it costs

To build:

| Change | Sessions | Adds | Waits on |
|---|---|---|---|
| `add-test-harness` | 1 | One development-only library, the JSON Schema checker (D44). About 150 lines of helpers, by the command study's count | The owner's ruling on record 0012 |
| `add-template-loop` | 1 | No library. The in-process Postgres is the template's own dependency (D25) | The starter schema and its access-rule tests |
| `add-skill-checks` | 1 | No library | A first skill and the routing table |
| `add-test-systems` | 1 | No library. A workflow file | Nothing more |
| `add-test-sandbox` | 1 for the safe parts; more once trials can run | No library | The owner's sandbox accounts and keys (D46) |
| `add-agent-runs` | 1 for the runner and routing cases; more for steps and journeys | No library. A few hundred lines, by the agent study's count | The first trial (D47), and leave for more |

To run, each month:

| | US dollars a month | Basis |
|---|---|---|
| Layers 1 to 5 on a working machine | 0 | |
| Continuous integration | 3 to 4, inside the 12 dollars included | Estimate from the price list in the command study: 100 pushes to pull requests at 2 Linux minutes (1.20), 60 of them also on Windows (1.20), 40 with the fresh-copy check (0.50), four weekly runs on all three systems (0.65). Whether part-minutes round up was not checked |
| The sandbox | 0 | Free plans, no scheduled run (D46). If the owner later starts a nightly run, the sandbox study estimates about 35 for Supabase's paid plan |
| Agent runs | 0 | Nothing runs beyond the first trial (D47). That trial is about 1 dollar once, capped at 5. If the owner later allows rounds, the agent study estimates about 20 for a routing round, 100 for a step round and 50 to 250 for a journey round, each before a release and not monthly |
| **Total under today's rulings** | **0 out of pocket** | |

## 8. The order to build in

`add-test-harness` as planned was more than one session: it had to build seven layers. It is split into six changes. Each is one session and one pull request, except where the table above says more will follow.

| Order | Change | What it gives | Needs |
|---|---|---|---|
| 1 | `add-test-harness` | The shared pieces, the additions to `pnpm check`, `pnpm test:commands` on Linux, and the new wording of the root guide | `research-test-architecture`, `add-template-app`, `add-runtime-cli` |
| 2 | `add-template-loop` | `pnpm test:template`, and the fresh-copy check on pull requests | `add-test-harness`, `add-auth-and-starter-schema` |
| 3 | `add-skill-checks` | The check of skill files inside `pnpm check` | `add-test-harness`, `add-doctor`, `add-agent-guides-to-template` |
| 4 | `add-test-systems` | The command loop on Windows and macOS (D43), and `pnpm test:tools` | `add-test-harness` |
| 5 | `add-test-sandbox` | The sandbox's safe parts now; step trials when the accounts exist | `add-test-harness`, `add-setup-flow` |
| 6 | `add-agent-runs` | The runner, the run record and the routing cases | `add-test-harness`, `research-test-agent-runs`, `add-agent-guides-to-template`, `add-concierge` |

Why this order. The first slice pays back soonest because every command built after it (the scaffold, `doctor`, set-up) can be tried as an agent runs it, in seconds and with no account, and because the packed-package trial is the check for the first thing `add-scaffold-command` must get right: carrying the template inside the package. The second and third are cheap and guard what is being written now. The fourth costs a little money and finds faults only once commands run other programs. The last two cannot run until the owner provides accounts and a key, so they come last whatever their worth.

`verify-phase-1` still needs only `add-test-harness`. The phase's exit criteria are walked by hand (root guide; specification, section 14), so the phase does not wait for the sandbox or for agent runs.

## 9. The drafted wording of the root guide

This is the text `add-test-harness` would put in place of "Testing, for now" in the root `AGENTS.md`, if the owner accepts record 0012. It is not applied by this research.

> ## Testing
>
> Plumbwell is tested in layers, cheapest first. Run the cheapest layer that can show your work is right, and say in your report which you ran. Decision record 0012 has the reasons.
>
> | Layer | Command | Proves | Run it |
> |---|---|---|---|
> | Checks of the files and unit tests of pure logic | `pnpm check` | Files have their shape; every decision the code makes is right | Before every commit |
> | Command loop | `pnpm test:commands` | The built commands run as an agent runs them, and the packed package installs | After a change under `packages` or `scripts/harness` |
> | Template loop | `pnpm test:template`; `pnpm template:check` before a merge | The app builds with no setting present and its access rules hold; a fresh copy is clean | After a change under `templates` |
> | Tool check | `pnpm test:tools` | Every flag we pass exists in the pinned tools | When a pinned tool or a flag changes |
> | Sandbox | `pnpm test:sandbox` | A set-up step works against real services | Only when the owner has provided the sandbox keys |
> | Agent runs | `pnpm test:agents` | What an agent does with the words we ship | Only with the owner's leave and a capped key |
>
> Each directory guide's "Testing here" says which of these apply there.
>
> - `pnpm check` holds no test that starts a process, reaches the network, needs an account or opens a browser, and stays under 20 seconds. If a change would slow it past that, say so and ask.
> - A unit test is for pure logic: argument parsing, messages, decisions, validation, the rules of a check. Hand the code a fake at its boundary, fed by a recording from `scripts/harness/recordings/`.
> - A test that starts a process is a loop test: name it `*.loop.test.ts`, and it runs only under `pnpm test:commands`.
> - A stand-in answers only from a recording. With none, it fails. Never write a stand-in that invents an answer.
> - A recording passes through the scrub before it is saved, and says whether it was recorded or written by hand.
> - Nothing outside `scripts/sandbox` makes, empties or deletes anything on a real service, and nothing that ships may import it.
> - A layer that cannot run on your machine says what is missing and fails. Report it as not run; never as passed.
> - Do not add a test tool or a new kind of suite without a change that the owner has agreed.
> - Note a test the specification names that you did not write in the change's design, under "Tests deferred".
> - If you believe a piece of work is unsafe to ship without a heavier layer, say so and ask.
>
> To run one directory's unit tests: `pnpm exec vitest run packages/create-plumbwell`.
>
> No test, fixture or recording holds a key-shaped literal: build such values from parts at run time. The secret scan and the leak gate fail on them.

The commands table of the root guide gains one row for each new command as it is built.

**`pnpm check` on 7 December 2026.** Run once for this document, at the end of the work, while four other sessions were building in the same folder. The result is reported with this change's tasks; the figure of about 7 seconds in section 3 is that run's time for the steps that passed.

## 10. What this research did not do

- It ran nothing but `pnpm check`. Every time quoted is from one of the four studies, on one Linux machine each.
- It did not look further at the tools the agent study found by search only. The owner has since ruled for a small runner of our own (D48), so the question is closed.
- Nothing on Windows or macOS has been run by any study. `add-test-systems` is where that first happens.
- No time or price in the sandbox study or the agent study is measured. Both wait on the owner's accounts and key.
- It changes no guide, no script and no part of the product specification. Section 12.2 of the specification can name these layers once the owner accepts the record; that edit is the owner's.

## Proposed edits

Not made by this research.

- **Root `AGENTS.md`**: the wording in section 9, and the commands table. Made by `add-test-harness`.
- **Each directory guide's "Testing here"**: as the second table of section 4. Made by the change that builds each command.
- **`openspec/config.yaml`**: its line "Testing is deliberately light for now" and its rule for tasks. Made by `add-test-harness`.
- **Product specification, section 12.2**: name the eight layers and their commands in place of the five-row table; keep "Now and later". For the owner.
- **Product specification, section 15**: no new source. This document relies only on what the four studies checked.
