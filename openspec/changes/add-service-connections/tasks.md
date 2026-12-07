# Tasks

## 0. Rulings of 7 December 2026

The owner ruled on the first wave of research (`docs/build/decisions.md`). Build each of these with the group it belongs to.

- [ ] 0.1 Check the third agent by hand before writing its configuration (D21).

## 1. Design

- [ ] 1.1 Read the findings of `spike-agent-surfaces`: where each agent reads MCP configuration, and what can be scoped to one project.
- [ ] 1.2 Check the two servers' addresses and scoping options against Supabase's and Vercel's current documentation, and add them to the product specification's section 15 with the date.
- [ ] 1.3 Write `design.md`: the files written for each agent, the entries' names, how Plumbwell's entries are told from the person's, the payload for an agent that keeps configuration elsewhere.

## 2. Build

- [ ] 2.1 The pure function that, from `.plumbwell/project.json`, gives the three connections: development (may write), production (read-only), Vercel.
- [ ] 2.2 One writer for each configuration format, each a pure function from the existing file's text and the connections to the new text, leaving other entries alone.
- [ ] 2.3 The check "connections registered and still scoped", shared with `doctor`.
- [ ] 2.4 The step: find the agents, write the files, or give the one action where configuration is kept elsewhere. Add it to the registry.
- [ ] 2.5 The template's configuration files, generated from the same writers, with the note that they are not edited by hand.

## 3. Unit tests

- [ ] 3.1 The connections: production is always read-only, every Supabase connection is scoped, none holds a key or token.
- [ ] 3.2 Each writer keeps the person's own entries and refuses a file it cannot read.
- [ ] 3.3 A widened configuration is found by the check.

## 4. Finish

- [ ] 4.1 See the connection work once in each supported agent in the owner's session, and note in `design.md` what was run where.
- [ ] 4.2 Update `packages/plumbwell/AGENTS.md` and `templates/AGENTS.md`, and run `pnpm guides:check`.
- [ ] 4.3 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
