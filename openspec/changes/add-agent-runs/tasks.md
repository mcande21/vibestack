# Tasks

Do not start before the owner has accepted decision record 0012 (D49), and before the first trial of `research-test-agent-runs` has reported. Groups 1 to 4 run no agent. Group 5 runs one, and needs the owner's leave and a capped key (D47): without them, stop after group 4, say so, and leave the rest unticked.

## 1. Prepare

- [ ] 1.1 Read `docs/research/testing-architecture.md`, `docs/research/testing-agent-runs.md` with the trial's findings, and `scripts/AGENTS.md`. Check each agent's current documentation for the flags the trial used, and note the date.
- [ ] 1.2 Write `design.md`: the run record, the adapter's interface, the case format, the guards, the limits, where the pins live, and what the trial showed differs from the documentation.

## 2. The record and the adapter

- [ ] 2.1 The run record's shape and its check. Unit tests.
- [ ] 2.2 The adapter for the agent the trial used: the command line as a pure function of a case and its limits, and the turning of its output into a record. Unit tests on the transcripts the trial saved, with nothing secret in them.
- [ ] 2.3 The outcomes of a run: passed, failed, off script, over its limit, could not be read. Unit tests.

## 3. The person and the facts

- [ ] 3.1 The script of replies, the guards, and the choice of the next reply as a pure function of the record so far. Unit tests, including two neutral replies and then "off script".
- [ ] 3.2 Facts read from a folder and a record: a file holds a value, no file outside a list changed, no tool call after the ask, no planted secret anywhere (built from parts at run time). Unit tests.
- [ ] 3.3 The report: facts and voice on separate lines, a count of passes out of runs, and the cost and time of each run.

## 4. Routing cases and the command

- [ ] 4.1 The case format, as the published method gives it, and the maker of a routing folder: the generated guide, real names and descriptions, stub bodies, built with the scratch-app maker.
- [ ] 4.2 About twenty routing requests for the rows of the routing table, in a person's words, with near misses.
- [ ] 4.3 The script `test:agents`: with no key or no cap it says which is missing and exits 1; `--size`, `--case` and `--runs`.

## 5. Run it, with the owner's leave

- [ ] 5.1 Run the routing cases three times each in one agent, under the cap. Report the passes, the cost and the time beside the estimates.
- [ ] 5.2 The voice judgment as a number in the report: one rule, one question, three votes. Never a pass or fail.

## 6. Finish

- [ ] 6.1 Update the layout in `scripts/AGENTS.md`, "Testing here" in `skills/AGENTS.md` and the root guide's commands table; run `pnpm guides:check`.
- [ ] 6.2 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran, what happened, what was run in an agent and what it cost.
