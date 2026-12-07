# Tasks

## 0. Rulings of 7 December 2026

The owner ruled on the first wave of research (`docs/build/decisions.md`). Build each of these with the group it belongs to.

- [ ] 0.1 Stop Next.js's development server from writing its own blocks into the template's `AGENTS.md`, so the file is only ours; note how in `design.md` with where it was checked (D37).

## 1. Read

- [ ] 1.1 Read the product specification, sections 5.5, 6.2, 7.1, 7.3, 7.6, 7.7 and 11.1, decision records 0001 and 0011, and `templates/AGENTS.md` ("two audiences").
- [ ] 1.2 Read `docs/research/hooks.md` for what a line in `AGENTS.md` can and cannot make an agent do.

## 2. Write the guide

- [ ] 2.1 `templates/default/CLAUDE.md`: one line that imports `AGENTS.md`.
- [ ] 2.2 "Start here": the quick `doctor`, and what to do when the command cannot be run.
- [ ] 2.3 "How requests are handled": the routing table, seven rows, and what to do with a request no row covers.
- [ ] 2.4 "Rules that do not bend": what needs a yes each time, and what is never done.
- [ ] 2.5 "How this app is built": the architecture rules in short and where things go, following the layout of section 7.1.
- [ ] 2.6 "When to stop and ask" and "Where to look".
- [ ] 2.7 Put the marks around each section Plumbwell owns.

## 3. Check by reading

- [ ] 3.1 Read every line against "name the outcome, not one agent's feature": no agent, button, file or command of one environment is named.
- [ ] 3.2 Check that every skill the table names is one a change in `docs/build/roadmap.json` adds, spelled as that change spells it.
- [ ] 3.3 Count the lines: under 200.
- [ ] 3.4 There is no pure logic in this change, so no unit test is written. Say so in the pull request.

## 4. Finish

- [ ] 4.1 Update `templates/AGENTS.md` (layout), and run `pnpm guides:check`.
- [ ] 4.2 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
