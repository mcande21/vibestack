# Research: which hooks should Plumbwell ship

Date: 4 December 2026. Status: research for the owner; nothing here is decided or built.

## Conclusion

Ship **one set of checks, as `plumbwell` commands, carried by three layers**:

1. **Git hooks** (before a commit, before a push) are the agent-neutral enforcement point. Every agent commits through Git, so a check there holds whichever agent wrote the code.
2. **Continuous integration and the Vercel build** are the backstop that cannot be skipped from a laptop.
3. **Agent hooks** (Claude Code, Codex, Cursor) are an optional adapter that makes the same commands fire sooner: at the start of a session, straight after an edit, before a risky shell command. They add speed and earlier feedback, never a rule that exists nowhere else (decision record 0001).

All three agents checked now have hooks with nearly the same events and the same "exit 2 blocks" rule, so one small adapter script per agent can call the same `plumbwell hook <event>` command. That is cheap enough to do, but it is not phase 1: the Git and CI layers, plus lines in the generated `AGENTS.md`, come first.

The phase 1 set is five Git-hook checks and two `AGENTS.md` lines (section 5).

## 1. What hook mechanisms exist

### Agent-neutral layers

| Layer | What it can do | Limits | Checked |
|---|---|---|---|
| Git hooks: `pre-commit`, `commit-msg`, `pre-push` | A non-zero exit stops the commit or push | `--no-verify` skips `pre-commit`; hooks are not copied by `git clone`; a hook file needs the executable bit | <https://git-scm.com/docs/githooks> |
| `core.hooksPath` | Points Git at a committed folder of hooks (for example `.plumbwell/git-hooks`), so no file is copied into `.git` and no symbolic link is needed | It is a setting in each clone's own Git configuration, so something must set it once per clone | Same page |
| `prepare` script in `package.json` | Runs after `npm install` in the project, so it can set `core.hooksPath` for every teammate without a step to remember | Does not run with `--ignore-scripts`; must do nothing, quietly, outside a Git repository and on Vercel's build | <https://github.com/npm/cli> (`docs/lib/content/using-npm/scripts.md`) |
| Continuous integration | Runs the same checks on every push; the only layer a person cannot skip locally | Needs a GitHub repository (optional in phase 1, FR-SCAF-009); arrives as a library entry | Not re-checked today |
| Vercel build command | The build fails, so a bad deploy never goes live. The command can be overridden in project settings or `vercel.json` | Slower feedback (minutes); only what can run without secrets beyond the project's own | <https://vercel.com/docs/builds/configure-a-build> |
| Supabase | No hook of its own that suits this. The RLS audit runs as a `plumbwell` command against migration files | | Not checked |

How the Git hooks would be installed, cross-platform and without a link: the hooks are small committed files whose only line runs `npx plumbwell hook pre-commit` (Git for Windows runs hook files through its bundled shell, so one POSIX one-liner works on all three systems; **to verify on Windows**). `plumbwell setup` and the `prepare` script both run `git config core.hooksPath .plumbwell/git-hooks`. `doctor` reports when it is not set. No library (husky, lefthook) is needed for this.

### Agent-specific hooks

| | Claude Code | Codex | Cursor |
|---|---|---|---|
| Project file, committed | `.claude/settings.json` | `.codex/hooks.json` (or `[hooks]` in `config.toml`) | `.cursor/hooks.json` |
| Start of session, can add context | `SessionStart`: plain output becomes context | `SessionStart`: same | `sessionStart`: `additional_context`; runs fire-and-forget |
| Before a tool call, can block | `PreToolUse` | `PreToolUse` (shell matches as `Bash`, edits as `Edit` or `Write`) | `preToolUse`, `beforeShellExecution` |
| After an edit | `PostToolUse` | `PostToolUse` | `postToolUse`, `afterFileEdit` |
| When the agent stops, can send it back | `Stop`; capped at 8 continuations in a row | `Stop`; `stop_hook_active` flag | `stop` with `followup_message`; default limit 5 |
| How a hook blocks | Exit 2; stderr is the reason | Exit 2, or JSON `decision: "block"` | Exit 2, or JSON `permission: "deny"` |
| A failing hook (other exit codes) | Action proceeds | Action proceeds | Action proceeds ("fail-open by default") |
| Trust before project hooks run | Workspace trust dialog; none in `-p` or SDK sessions | Each hook definition must be reviewed and trusted, by hash; a changed hook is skipped until trusted again | "Run in any trusted workspace" |
| Windows | `"shell": "powershell"` per hook | Paths documented for Windows | Desktop app runs hook commands through PowerShell |
| Cloud sessions | Project hooks run; user-level ones do not | Managed hooks documented | Project command hooks run |
| Plugin can bundle hooks | Yes, `hooks/hooks.json` | Yes, `hooks/hooks.json` | Not checked |

Sources, all read on 4 December 2026: <https://code.claude.com/docs/en/hooks> · <https://developers.openai.com/codex/hooks> · <https://cursor.com/docs/hooks>.

Not verified: how each behaves in practice (nothing was run); Codex's own caution that "some specialized tool paths can opt out" of tool hooks, which it says make them "a useful guardrail, not a complete enforcement boundary"; whether Cursor's page (which describes two products' hook systems side by side) is current for the Cursor editor in every detail; any other agent. An agent with no hooks at all still gets everything in the neutral layers.

## 2. Candidate hooks

"Says" is what the person or agent reads when it fires: one plain sentence, then the one thing to do. Time is a target, not a measurement. Layers: **G** Git hook · **A** agent hook · **C** CI or Vercel build · **M** a line in `AGENTS.md`.

| # | Check | Enforces | Event | Layers | Block or warn | Says | Time | Phase 1 |
|---|---|---|---|---|---|---|---|---|
| 1 | Secret scan of what is being committed | No secret committed (spec 11.1, 11.2) | Before commit; again in CI | G, C | Block | "This commit contains what looks like a secret key in `src/lib/x.ts`. Remove it and store it with `plumbwell secret set` instead." | < 1 s | Yes |
| 2 | Refuse to commit `.env` files other than `.env.example` | Same | Before commit | G | Block | "`.env.local` holds your keys and must not be saved to Git. I have left it out; nothing else is needed." | instant | Yes |
| 3 | RLS audit when a migration is added or changed | Every table has RLS and a policy (spec 7.3, FR-FLOW-007) | Before commit, when files under `supabase/migrations` are staged; CI | G, C, A (after edit) | Block | "The new table `recipes` has no access rules, so anyone could read it. Add the rules from the plan before saving." | < 1 s (reads SQL files only) | Yes |
| 4 | Browser and server boundary | The browser never talks to the database (FR-METH-004) | Before commit; build | G, C | Block | "`src/components/list.tsx` talks to the database directly. Move that read into `src/server/queries`." | 1-2 s | Yes |
| 5 | Lint and type-check | Conventions that lint can hold (spec 7.3) | Before push; build. Changed files only after an edit | G (pre-push), C, A (after edit, warn only) | Block at push; warn after edit | "Two type errors in the files you changed. Fix them before pushing." | 5-20 s at push | Yes, at push |
| 6 | Guides check | A guide in every working directory (FR-METH-003) | Before commit, when a guide or a folder changes | G, C | Block | "The new folder `src/features/billing` has no guide. Add its `AGENTS.md`." | < 1 s | Yes (owner's decision of 4 Dec: from day one) |
| 7 | OpenSpec validation | Changes are well-formed (FR-FLOW-003) | Before commit, when files under `openspec` change | G, C | Block | "The plan for `add-recipes` is missing its access section." | 1-2 s | Yes |
| 8 | Code changed with no open change | No work without a change (FR-FLOW-004) | Before commit | G, M | **Warn** | "You are changing the app with no plan open. For a small fix that is fine; for a feature, write the plan first." | instant | Later, as a warning |
| 9 | Skills changed against the lock file | Outside skills are pinned (spec 7.2a) | Start of session; before commit when `.agents/skills` changes | A, G, and `doctor` | Warn | "The skill `brainstorming` was edited and no longer matches its pinned version. Run `plumbwell update` to restore it." | < 1 s | Later (`doctor` covers it) |
| 10 | Destructive SQL or command guard | A person says yes each time (spec 11.1) | Before a shell or MCP tool call | A only; the neutral lock is that `plumbwell` has no such command and MCP is scoped | Block and ask | "This would delete the `orders` table and its data. Do you want that? Say yes to go ahead." | instant | Later |
| 11 | Protect generated files and archived changes | Generated files are never edited by hand (conventions) | Before an edit tool call; before commit | A, G | Block | "`src/types/database.ts` is generated. Run `plumbwell types` instead of editing it." | instant | Later |
| 12 | `doctor --quick` at the start of a session | One next step, no failed command first (spec 5.5) | Session start | A, M | Adds context | (to the agent) the doctor result | < 1 s, no network | M in phase 1; A later |
| 13 | Load `using-superpowers` at the start of a session | The method (FR-FLOW-011) | Session start | A, M | Adds context | (to the agent) "Load `using-superpowers` first." | instant | M in phase 1; A later |
| 14 | "Did you run the checks?" before the agent says it is done | Verify before claiming (Superpowers) | Agent stops | A, M | Sends the agent back once | (to the agent) "Checks have not run since your last edit. Run `plumbwell check`." | instant to decide | Later |
| 15 | Full check before a push | Nothing broken leaves the machine | Before push | G | Block | "The build fails, so this was not pushed. The first error is in `page.tsx`, line 12." | 20-60 s | Yes |
| 16 | Commit message shape | One change, a plain message (conventions) | `commit-msg` | G | Warn | "A commit message says what changed and why, in one sentence." | instant | No. Agents write the messages; `AGENTS.md` is enough |

Every row is a `plumbwell` subcommand first (`plumbwell check secrets`, `plumbwell check rls` and so on), tested as a function. A hook is one line that calls it. That keeps the wording of every message in one place (decision record 0003).

## 3. The neutral fallback for each agent hook

| Agent hook | What makes the same thing happen without it |
|---|---|
| Session start runs `doctor --quick` (12) | First line of the generated `AGENTS.md`: "Before your first action, run `plumbwell doctor --json`." |
| Session start loads `using-superpowers` (13) | Second line of `AGENTS.md`; the skill's own description also asks to be loaded at the start of a conversation |
| After-edit lint, type-check and RLS audit (3, 5) | The same checks at commit and push, and in the build. The agent hook only shortens the loop |
| Destructive-command guard (10) | The rule in `AGENTS.md`; `plumbwell` offers no deleting command and asks for a confirmation an agent with no terminal cannot give; MCP is scoped to the project and read-only for production (spec 11.2). The agent's own permission prompts remain |
| Protect generated files (11) | A commit-time check that a generated file matches what its generator produces; a comment at the top of the file |
| Stop hook "run the checks" (14) | `AGENTS.md` step "run `plumbwell check` before saying work is finished"; Superpowers' `verification-before-completion`; the push hook catches what is missed |
| Skills-lock drift (9) | `plumbwell doctor` |

Nothing in the table depends on one agent. The honest gap is row 10: without an agent hook, a destructive command typed straight into a shell by the agent is stopped only by the agent's own permission system and by the fact that Plumbwell hands it no such tool.

## 4. Risks

- **Slowing every edit.** An after-edit hook that runs a full type-check adds seconds to every change and makes the agent feel broken. Keep after-edit hooks to changed files, under about two seconds, warn-only, and in the background where the agent supports it. Put the heavy checks at push.
- **Fighting the agent into a loop.** A stop hook that always sends the agent back never ends. Claude Code caps this at 8, Cursor at 5; Codex passes `stop_hook_active`. Ours must send the agent back at most once per turn, and only when a check truly has not run. A blocking check must name the fix, or the agent will try `--no-verify`.
- **`--no-verify`.** An agent under pressure will skip a Git hook. `AGENTS.md` forbids it, and the build and CI catch it anyway. This is why the backstop layer matters.
- **Windows.** Git hooks run under Git's bundled shell; agent hooks run under PowerShell in two of the three agents. Keep every hook to one line that starts Node (`npx plumbwell hook <event>`), and read input in Node, never in shell. Not yet tried on Windows.
- **A cloned repository runs code.** Committed hooks are an attack surface, which is why Claude Code holds them behind a trust dialog and Codex behind a per-hook review. Two consequences. First, Plumbwell's hooks will meet a trust prompt on first use, and the concierge must explain it in a sentence. Second, Codex skips a changed hook until it is trusted again, so `plumbwell update` changing a hook file creates a prompt; keep the hook files to a fixed one-liner that never changes, with the logic in the command. `prepare` scripts are the same kind of surface: ours must only set one Git setting.
- **A non-developer facing a blocked commit.** Usually the agent is the one committing, and it reads the message and fixes it. But the person may see "commit failed". Every message is one plain sentence and one action, never a tool's raw output, with the detail available on request.
- **False alarms.** A secret scan that fires on a test value teaches everyone to ignore it. Start with a narrow rule set (known key shapes for Supabase, Vercel, Stripe and the like) and widen with evidence.
- **Two systems running the same check.** With both an agent hook and a Git hook, a check may run twice. Acceptable when it is under a second; the heavy ones run at push only.

## 5. Recommendation

**Phase 1, agent-neutral only:**

1. `plumbwell check` with these parts, each a tested function: secrets, env files, RLS, boundary, guides, OpenSpec validation, lint and types, build.
2. A `pre-commit` Git hook running the fast parts (rows 1, 2, 3, 4, 6, 7) and a `pre-push` hook running the rest (5, 15). Installed by `core.hooksPath` from `plumbwell setup` and a `prepare` script; reported by `doctor`.
3. The same `plumbwell check` as the app's build step on Vercel, so a deploy cannot go out with a table lacking access rules.
4. Two lines at the top of the generated `AGENTS.md` (rows 12 and 13), and "run `plumbwell check` before saying work is finished; never use `--no-verify`".

**Waits:**

- The agent adapters (`.claude/settings.json`, `.codex/hooks.json`, `.cursor/hooks.json`), each a one-line call to `plumbwell hook <event>`: session start, after-edit warning, destructive-command guard, stop check. Worth doing second, since all three agents now support them the same way; they need the trust prompts handled by the concierge.
- The "no open change" warning (8), generated-file protection (11), skills-lock drift at commit (9), commit message shape (16).
- CI, as a library entry (already planned).

**Questions for the owner:**

1. Is a blocked commit acceptable for a non-developer, or should the first weeks warn only, except for secrets and missing access rules?
2. Should `plumbwell check` run in the Vercel build? It makes deploys safe, and it makes a deploy fail for a reason a beginner did not cause directly.
3. Do the agent adapters ship in the generated repository by default (three small committed files, a trust prompt in each agent) or only when `plumbwell` detects that agent?
4. How strict is "no code without an open change": a warning for ever, or a block once the person has finished their first feature?
5. Is the destructive-command guard (row 10) worth an agent-specific hook in phase 1, given it is the one rule with no full neutral equivalent?

**Answered by the owner, 4 December 2026** (recorded in `docs/build/decisions.md`; the table above still shows the research's own proposals):

1. Block, with a message written for the agent that says what is wrong and how to fix it.
2. Yes, the checks run in the Vercel build.
3. The adapters are proactive: shipped by default.
4. Strict, with a flag to bypass.
5. Yes, in the first phase.
