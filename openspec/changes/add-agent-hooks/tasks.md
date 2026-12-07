# Tasks

## 0. Rulings of 7 December 2026

The owner ruled on the first wave of research (`docs/build/decisions.md`). Build each of these with the group it belongs to.

- [ ] 0.1 An adapter ships for each supported agent; `plumbwell hook` is safe to run twice for one edit and exits 2 to block (D36).
- [ ] 0.2 Check the third agent by hand before writing its adapter (D21).

## 1. Read and design

- [ ] 1.1 Read the findings of `spike-agent-surfaces` in `docs/research/agent-surfaces.md`: each agent's hook file, events, how a hook blocks, and its trust prompt.
- [ ] 1.2 Write `design.md`: the events of `plumbwell hook` for agents, what each reads and returns, the path and content of each agent's file, the list of destructive commands, and what was run where. Correct `docs/research/hooks.md` where the spike differs.

## 2. The events

- [ ] 2.1 `hook session-start`: run `doctor --quick` and print its result for the agent.
- [ ] 2.2 `hook after-edit`: the fast checks on the files in the event; advice, never a block.
- [ ] 2.3 `hook before-command`: match the command against the list; block with the plain reason.
- [ ] 2.4 `hook before-stop`: remind once in a turn, when no check has run since the last edit.
- [ ] 2.5 Read each agent's event input in Node, never in shell, behind one small function per agent.

## 3. The guard's list

- [ ] 3.1 The destructive commands as data: SQL that drops or truncates, deleting a cloud project, rewriting or force-pushing history, removing the repository's files wholesale.
- [ ] 3.2 Unit tests: each listed command is matched; ordinary commands that look similar are not; the once-per-turn rule; each agent's input is read into the same plain value.

## 4. The template

- [ ] 4.1 One hook file per supported agent, in the place that agent reads, each a few lines that call `plumbwell hook <event>`.
- [ ] 4.2 Deny rules for the listed commands, where an agent supports them.
- [ ] 4.3 The concierge's sentence for an agent's trust prompt, kept with the skill that speaks it.
- [ ] 4.4 Check that each rule a hook carries is also in the guide or a Git hook, and note where it is.

## 5. Try it

- [ ] 5.1 In each supported agent: the session-start result arrives; a planted fault is reported after the edit; a drop is stopped. Record what was seen and on what date.
- [ ] 5.2 Add each outside fact relied on to the product specification's section 15.

## 6. Finish

- [ ] 6.1 Update `packages/plumbwell/AGENTS.md` and `templates/AGENTS.md`, and run `pnpm guides:check`.
- [ ] 6.2 Run `OPENSPEC_TELEMETRY=0 pnpm check` and report what ran and what happened.
