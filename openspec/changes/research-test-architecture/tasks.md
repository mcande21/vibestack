# Tasks

## 1. Read

- [ ] 1.1 Read the four studies under `docs/research/` (`testing-command-loop.md`, `testing-app-loop.md`, `testing-cloud-sandbox.md`, `testing-agent-runs.md`) and the product specification, section 12.2.
- [ ] 1.2 List where two studies recommend different tools for the same job, and where they would build the same fixture twice.

## 2. Design

- [ ] 2.1 Write the table of layers: what each proves, what it cannot, what it needs, how long it may take.
- [ ] 2.2 Write what runs when: inside `pnpm check`, on demand, before a merge, on a schedule. Show that `pnpm check` stays well under a minute, with the measured times.
- [ ] 2.3 Name one command for each layer, and the layer each directory guide's "Testing here" should point to.
- [ ] 2.4 Name what is shared between layers and where it lives.
- [ ] 2.5 Give the cost to build and to run each month, and the order to build in.
- [ ] 2.6 Write it all to `docs/research/testing-architecture.md`, conclusion first.

## 3. Put it to the owner

- [ ] 3.1 Draft the decision record "How Plumbwell is tested" in `docs/decisions/`, marked proposed, and list it in `docs/decisions/README.md`.
- [ ] 3.2 Draft the new wording of the root guide's "Testing, for now" inside the research document. Do not edit the root guide.
- [ ] 3.3 Add the question to `docs/build/open-questions.md` with today's rule as its default.
- [ ] 3.4 Rewrite `openspec/changes/add-test-harness` to match the design, and split it in `docs/build/roadmap.json` if it is more than one session's work. Run `pnpm roadmap:build`.

## 4. Finish

- [ ] 4.1 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
- [ ] 4.2 Report to the owner in a few lines: the design, what it costs, and the one ruling needed.
