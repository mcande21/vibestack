# Tasks

## 1. Before building

- [ ] 1.1 Read `docs/research/design-tools.md` (the findings of `spike-design-tools`) and `docs/research/frontend-design-tools.md`, and correct this change where they differ.
- [ ] 1.2 Write `design.md`: the check names, the list of blocking and advising rules and where it lives, how a detector finding becomes a fix message, how a browser is found without naming any one environment, and the tests deferred.
- [ ] 1.3 Check the detector's current documentation for its version, its output and how its telemetry is turned off; list it in the product specification's section 15 with the date.

## 2. Pin the tools

- [ ] 2.1 Add the detector to the template as an exact development dependency from its `latest` tag, with telemetry off by a committed `.impeccable/config.json`; the checks also set `DO_NOT_TRACK=1`. (From wave 0 research, `docs/research/design-tools.md`.)
- [ ] 2.2 Pin Impeccable's skill and `web-design-guidelines` in the template's `.agents/skills/` and `skills-lock.json`. Pin shadcn's own skill as well, by commit (D39, ruled 7 Dec 2026); do not add its MCP server.
- [ ] 2.3 Check that the template's destructive colour pair meets contrast (D38; `add-app-shell` changes it), since the stock pair fails the blocking rule.
- [ ] 2.4 Find out how the pinned Impeccable skill and the pinned package stay on one engine version, so the skill does not download an engine; record the answer.

## 3. The checks

- [ ] 3.1 The pure function from a detector finding to a fix message, and the list of rules as data.
- [ ] 3.2 The design-file check: well formed, references resolve, contrast. It uses `plumbwell design build --check` and the format's own lint.
- [ ] 3.3 The source check, as a line in the registry of checks.
- [ ] 3.4 The rendered check: every page in one call, at two widths, with "skipped, and what was not checked" as a result of its own. Plumbwell looks for a browser itself before calling the detector.
- [ ] 3.5 Unit tests: a finding becomes the right message, an advising rule does not fail, an unlisted rule is advice, contrast arithmetic, the skipped result.

## 4. The skill

- [ ] 4.1 Write `skills/plumb-ui/SKILL.md`: tokens, primitives, where a component goes, which tool when. Under 500 lines, no agent named.
- [ ] 4.2 Copy it into the template the way the other Plumbwell skills are copied.

## 5. Finish

- [ ] 5.1 Run the three checks on a fresh copy of the template (all pass) and on a copy with planted faults (each is found). Run the eight blocking rules against the real template's pages and promote or demote from what is found.
- [ ] 5.2 Update each directory guide the proposal names, and run `pnpm guides:check`.
- [ ] 5.3 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
