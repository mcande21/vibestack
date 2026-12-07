# Proposal: Testing research: the layers, and what runs when

Tracked in: [mcande21/vibestack#10](https://github.com/mcande21/vibestack/issues/10)

## Why

Four studies answer how to test four different things quickly: the commands, the template app, set-up against real services, and what an agent does with what we ship. Each will recommend its own tools. Without one design over them, an agent building a change will not know which test to run, `pnpm check` will slow down as each layer is added, and the same fixture will be built twice. The root guide's rule ("Testing, for now") keeps testing light until the owner says otherwise; this change puts the proposal for what comes next in front of the owner. The owner asked for this research on 4 December 2026 (spec 12.2).

## What Changes

Research only. Nothing here ships and no test tool is added.

- Read the four studies and draw one design from them, written to `docs/research/testing-architecture.md`:
  - **The layers**, from cheapest to dearest: checks of the files themselves, unit tests of pure logic, the command loop, the app loop, the sandbox of real services, agent runs, and a person walking a journey. For each: what it proves, what it cannot, and what it needs.
  - **What runs when**: on every commit inside `pnpm check`, on demand while building, before a merge, and on a schedule. The time each may take.
  - **One command for each layer**, and which layer each directory's guide sends its reader to under "Testing here".
  - **What is shared**: one set of fixtures, one scratch-app maker, one place for recorded answers.
  - **What it costs** to build and to run each month, and the order to build it in so that the first slice pays back soonest.
- Draft a decision record, "How Plumbwell is tested", for the owner to accept or change. It is costly to reverse, so it is a record and not a row (`docs/conventions.md`, section 8).
- Draft the new wording of the root guide's "Testing, for now" for the owner. It is not applied by this change.
- Rewrite the tasks of `add-test-harness` to match what the owner accepts, and split it if it is more than one session's work.

Requirements covered: none. Phase: 1.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- None.

## Impact

- `docs/research/testing-architecture.md`, a draft record in `docs/decisions/`, a question in `docs/build/open-questions.md`, and the change `add-test-harness`.
- Guides affected: None by this change. The record it drafts will change the root guide and every directory guide's "Testing here" when the owner accepts it; `add-test-harness` makes those edits.

## Out of scope

- Building any of it: `add-test-harness`.
- Tests inside a generated app for the person's own features. That is a convention of the template (spec 7.6), not of this repository.

## Needs from the owner

- A ruling on the drafted decision record: accept, change or refuse. Until then the root guide's rule stands and `add-test-harness` does not start.

## Open questions

- None of the rows in `docs/build/open-questions.md` affects this change. It adds one: how Plumbwell is tested, with the default "as the root guide says today".
- D25, D42 to D48: answered 7 Dec 2026 (from wave 0 research). D25: two tiers: an in-process Postgres before every commit, the app's own client against the development project before a merge; never `supabase test db`. D27: `supabase db advisors` for now. D28: a branch named `release` is production and main is staging; to be confirmed on a free account. D29: undo reaches one step; a second undo in a row offers to release an older version again. D30: staging stays behind Vercel's sign-in, with a shareable link on request. D31: set-up finds an organisation-owned repository before creating anything on Vercel; whether an agent-authored commit deploys is the first thing tried with a real account; the first-release checklist points to Vercel's terms. D32: the temporary deploy is kept as the reward and is never a gate. D33: a small table of variable names, plus `--cloud` and `--local`. D34: what the `skills` installer writes, compared with the lock file by `doctor`. D35: allowed; `doctor` mentions it once. D36: an adapter ships for each agent; `plumbwell hook` is safe to run twice and exits 2 to block. D37: turned off in the template, so the file is only ours. D38: the template changes the colour pair; the rule stays strict. D39: shadcn's skill is pinned by commit; its MCP server is not. D40: it advises and never blocks. D42: tests that start a process and the template's own checks stay out of `pnpm check`, each behind its own command. D43: Windows on pull requests that touch `packages` or `templates`; all three systems weekly and before a release. D44: a JSON Schema checker may be added for the harness; a package linter may not. D45: the `--json` shape is published as one versioned JSON Schema file in the `plumbwell` package. D46: the owner makes the sandbox accounts when ready; free plans; no shared project and no scheduled run yet. D47: approved in principle for the first trial up to five US dollars; nothing runs until the owner provides a capped key. D48: the proposed reference features stand for planning; a small runner of our own; a voice judgment advises.

## From wave 0 research

Findings of 4 December 2026 to design to. `docs/research/wave-0-findings.md` has the whole list; nothing here changes a requirement.

- Taken as given from the four studies: the fake at the boundary and the stand-in programs read one folder of recordings; the command loop is one command of about 3 seconds; the app loop is two layers (the app in place with no database, and in-process access-rule tests) with a hosted project as a third on demand; the sandbox runs one at a time; agent runs come in three sizes with two kinds of score.

## Needs

- Needs: `research-test-command-loop`, `research-test-app-loop`, `research-test-cloud-sandbox`, `research-test-agent-runs`.
- Unblocks: `add-test-harness`.

`docs/build/roadmap.json` is the source for both; `docs/build/build-plan.md` shows them as waves.
