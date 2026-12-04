# Research: how each agent finds skills, runs hooks and reads MCP configuration

Date: 4 December 2026. Change: `spike-agent-surfaces`. Status: first part only.

**Everything here is from documentation, not tried.** No session in Codex or Cursor was available, and no agent run was started for this document. The two exceptions are marked "seen in this session": things visible in the Claude Code session that wrote this file. The trials that would turn these answers into findings are in "Trials that wait on the owner".

## Conclusion

1. **No single skills folder is read by all three agents.** Codex reads `.agents/skills/`. Cursor's editor reads `.agents/skills/` too. Claude Code's documentation names only `.claude/skills/` and never `.agents/skills/`. So a generated app needs an entry under `.claude/skills/` for every skill (a link or a copy), not only the pinned folder. This repository already works that way: `.claude/skills/` holds links into `.agents/skills/`.
2. **Cursor is now called Grok Build, and it is two surfaces that read different folders.** The documentation address for Cursor now redirects to Grok Build's. The editor ("Agents Window") still uses `.cursor/` paths. The terminal program reads `.grok/skills/` and `.grok/hooks/` for a project, and does not list the project's `.agents/skills/`. The specification's "Cursor" column needs the owner to say which surface is supported.
3. **Hooks: all three block on exit code 2, and only 2.** Any other failing code lets the action go ahead. `plumbwell hook` must therefore exit 2 to block, never 1. The file places and the JSON shapes differ, but one short file per agent is enough.
4. **A check can fire twice in Grok Build.** By default it also loads Claude Code's hook file, so an app that ships both `.claude/settings.json` and `.cursor/hooks.json` runs the same command twice there.
5. **A session-start hook is not available everywhere.** In Grok Build it does not run in hosted cloud agents and the agent does not wait for it. Superpowers' Codex plugin declares no hooks at all. This supports the design that the first line of `AGENTS.md` carries the job, but whether that line works as well is still untested.
6. **With the Superpowers plugin on and the pinned copies in the repository, a session sees each skill twice** in Claude Code and Codex, by their own documentation. What that does to behaviour is untested.
7. **Project-level MCP configuration exists in all three.** The specification says Codex has none; it now has `.codex/config.toml` for a trusted project.

How sure, overall: high on where files live and what exit codes mean (each read today on the vendor's own page); low on anything about behaviour.

## Where each fact was checked

All read on 4 December 2026.

| Short name | Page |
|---|---|
| CC skills | <https://code.claude.com/docs/en/skills> |
| CC hooks | <https://code.claude.com/docs/en/hooks> (mentions version 2.1.295) |
| CC memory | <https://code.claude.com/docs/en/memory> |
| CC MCP | <https://code.claude.com/docs/en/mcp> |
| Codex skills | <https://learn.chatgpt.com/docs/build-skills> (the old `developers.openai.com/codex/skills` redirects here) |
| Codex hooks | <https://learn.chatgpt.com/docs/hooks> (old `developers.openai.com/codex/hooks` redirects here) |
| Codex MCP | <https://learn.chatgpt.com/docs/extend/mcp> |
| Codex plugins | <https://learn.chatgpt.com/docs/plugins> |
| GB skills | <https://docs.grok.com/build/agents-window/skills> (old `cursor.com/docs/skills` redirects here) |
| GB hooks | <https://docs.grok.com/build/agents-window/hooks> (old `cursor.com/docs/hooks` redirects here) |
| GB Claude hooks | <https://docs.grok.com/build/agents-window/reference/third-party-hooks> |
| GB MCP | <https://docs.grok.com/build/agents-window/mcp> |
| GB terminal hooks | <https://docs.grok.com/build/features/hooks> |
| GB terminal skills | <https://docs.grok.com/build/features/skills-plugins-marketplaces> |
| GB home folder | <https://docs.grok.com/build/agents-window/customize-cursor> |
| Superpowers | <https://github.com/obra/superpowers>: the README, `hooks/hooks.json`, `hooks/hooks-cursor.json`, the three plugin manifests and `skills/using-superpowers/SKILL.md` on the main branch, version 7.0.2 |
| Installer | <https://github.com/vercel-labs/skills> and its `docs/agents.md` |

Limits of the reading. The pages were read through a fetch tool that summarises, and two long pages (CC hooks, CC skills) were read in parts; quotations below are the ones the tool returned verbatim. The rename of Cursor rests on the redirect seen today and a banner on `cursor.com` ("Cursor is now Grok Build"); press reports date it 30 November 2026 and give the terminal program's version as 2.0.5, but no vendor page with a date was found. No version number was found for Codex.

In this repository: `.agents/skills/` holds OpenSpec's seven skills only; `.claude/skills/` holds links to them. There is **no `skills-lock.json` here** (the task named one): Superpowers is not installed in this repository, so the lock file's real shape was not seen. The installer's page says it is "version 2" and records a `computedHash` per skill and the `commit` for a Git source.

## Question 1. Where skills are found, and how one is called

| | Claude Code | Codex | Grok Build editor (was Cursor) | Grok Build terminal |
|---|---|---|---|---|
| Project folders read | `.claude/skills/`, in the start directory and each parent up to the repository root; nested `.claude/skills/` | `.agents/skills/` in every directory from the working directory up to the repository root | `.agents/skills/` and `.cursor/skills/`, anywhere in the repository; also `.claude/skills/` and `.codex/skills/` "for compatibility" | `.grok/skills/`, walked up to the repository root; plugin skills; extra paths set in the person's own `~/.grok/config.toml` |
| Reads the project's `.agents/skills/` | **Not documented.** The page never names it | **Yes** | **Yes** | **Not listed.** Only `~/.agents/skills/` in the home folder is |
| Person's own folders | `~/.claude/skills/` | `~/.agents/skills/` | `~/.agents/skills/`, `~/.cursor/skills/` | `~/.grok/skills/`, `~/.agents/skills/` |
| Called by name | `/name`; a plugin's skill is `/plugin:name` | `$name`, or pick from `/skills` | `/name` in the chat | `/name` |
| Chosen by the agent | Yes, from the description | Yes, unless the skill turns it off | Yes, unless `disable-model-invocation` | Not read |
| Links followed | Not stated on the page. Seen in this session: yes, on Linux | "Codex supports symlinked skill folders" | Not stated | Not stated |

Sources: CC skills; Codex skills; GB skills; GB terminal skills.

What follows:

- **Claude Code needs `.claude/skills/<name>`.** The installer's own table agrees: its project path for Claude Code is `.claude/skills/`, and `.agents/skills/` for Codex and Cursor. Seen in this session: OpenSpec's skills, reached only through the links in `.claude/skills/`, are listed and usable. A link is a risk on Windows, where Git may write it as a plain file; a copy doubles the files that the lock file must cover. Not tried on Windows. How sure: high that the folder is needed, medium on links.
- **The Grok Build terminal is the gap.** Its page lists neither `.agents/skills/` nor `.cursor/skills/` for a project. It says it reads Claude Code's skills "alongside `.grok/`" without naming a path, so the `.claude/skills/` entries may cover it. How sure: low. This is the first thing to try if that surface is supported.
- **The guide must not use one agent's calling syntax.** `/name` in two, `$name` in one. The generated `AGENTS.md` should say "load the skill `using-superpowers`", as the specification already words it.
- **A skill's name changes inside a plugin.** In Claude Code a plugin's copy is `superpowers:brainstorming`; the repository's copy is `brainstorming`. `using-superpowers` itself writes "superpowers:brainstorming" in its text. With only the pinned copies, that exact name does not exist in Claude Code. Probably harmless; part of trial B.
- Claude Code now reads `AGENTS.md` by itself when there is no `CLAUDE.md` (CC memory). With a `CLAUDE.md` present it reads only that, so the one-line `CLAUDE.md` that imports `AGENTS.md` is still right.
- Claude Code lists every skill's description in context within a budget of 1% of the context window, and "drops descriptions starting with the skills you invoke least" when it overflows. All of Superpowers (15 skills), OpenSpec (7), the vendors' and Plumbwell's own is a long list. Not measured.

## Question 2. Hook events, what blocks, where the file lives

| | Claude Code | Codex | Grok Build editor | Grok Build terminal |
|---|---|---|---|---|
| Project file | `.claude/settings.json` | `.codex/hooks.json`, or `[hooks]` in `config.toml` | `.cursor/hooks.json` | `.grok/hooks/*.json`; it also reads `.claude/settings.json` and `.cursor/hooks.json` |
| Events (count today) | 34 | 14 | 21 | 14 |
| The ones Plumbwell would use | `SessionStart`, `PreToolUse`, `PostToolUse`, `Stop` | `SessionStart`, `PreToolUse`, `PostToolUse`, `Stop` | `sessionStart`, `beforeShellExecution` or `preToolUse`, `afterFileEdit` or `postToolUse`, `stop` | `SessionStart`, `PreToolUse`, `PostToolUse`, `Stop` |
| Blocks | Exit 2, reason on stderr; or exit 0 with JSON `permissionDecision: "deny"` | Exit 2, reason on stderr; or JSON `permissionDecision: "deny"` (older `decision: "block"` still read) | Exit 2, "equivalent to `permission: "deny"`"; or exit 0 with JSON `permission: "deny"` and `agent_message` | Exit 2 on `PreToolUse`; or JSON `decision: "deny"` |
| Any other failing exit code | Action goes ahead, unless the hook sets `onFailure: "block"` (2.1.295 or later) | Action goes ahead | Action goes ahead, unless the hook sets `failClosed: true` | Action goes ahead, unless `failClosed: true` |
| Session start | Plain output becomes context. Exit 2 does not block | "Plain text on `stdout` is added as extra developer context" | Returns `additional_context`; "runs as fire-and-forget; the agent loop does not wait" | Not described |
| Stop | Exit 2 sends the agent back; capped at 8 in a row, counted afresh after each tool call; input carries `stop_hook_active` | Must print JSON at exit 0 ("Plain text output is invalid for this event"); `stop_hook_active` | `followup_message`; `loop_limit` default 5 | Not described |
| Trust before a project's hooks run | The workspace trust dialog. In `-p` and SDK sessions the folder is treated as trusted | The project must be trusted, and "Codex requires you to review and trust the exact hook definition" (`/hooks`) | The page says both "Require the workspace to be trusted" and "Run without a separate trust step" | `/hooks-trust`, or `--trust` at launch |
| Working directory | Not re-read; `CLAUDE_PROJECT_DIR` is set | The session's directory; the page advises resolving from the Git root | The project root | Not read |
| Windows | Bash by default, "or to `powershell` on Windows when Git Bash isn't installed" | A `commandWindows` override per hook | Hook commands run through PowerShell | Not read |
| Timeout if unset | 600 s | 600 s | "platform default" | 600 s on `Stop` |

Sources: CC hooks; Codex hooks; GB hooks; GB Claude hooks; GB terminal hooks.

What follows:

- **Exit 2 is the contract.** A `plumbwell` check that fails with exit 1, as a Git hook would expect, blocks nothing in any agent. `plumbwell hook <event>` needs its own mapping: 2 to block, 0 otherwise, and never another code for "blocked". How sure: high.
- **Grok Build runs Claude Code's hooks too.** "Claude Code hooks load when the 'Include Third-Party Plugins, Skills, and Other Configs' setting is on, which is the default", and "All matching hooks run". The terminal reads all three files. So the same `plumbwell` command fires twice per event there. The command must be safe and cheap to run twice, or know it already ran. How sure: medium (documented; the size of the nuisance is not known).
- **The agents send different input.** Cursor's shell hook receives `command` and `cwd` at the top level; its `preToolUse` names the tool `Shell`. Claude Code and Codex name it `Bash` (their input shape was not re-read today). Codex reports file edits as `apply_patch`, matched also as `Edit` or `Write`. The hook line should say which agent is calling, so the command knows which shape to read.
- **Session start is the weakest event.** Grok Build does not wait for it and does not run it in hosted cloud agents ("Not supported: sessionStart, sessionEnd, MCP hooks"). Whether its `additional_context` reaches the first turn is not stated.
- **Tool hooks are not a boundary in Codex.** Hosted tools such as web search are not intercepted, and "Treat tool hooks as a useful guardrail, not a complete enforcement boundary". The guard on destructive commands stays a second line, as decision record 0001 says.
- **On Windows, do not use Claude Code's direct-spawn form.** With `args`, "The `.cmd` and `.bat` shims ... can't be spawned without a shell", and `npx` on Windows is such a shim. Keep the hook a plain command string.

### Where `docs/research/hooks.md` is out of date

It is not edited here. Corrections, by its own section:

1. Section 1, sources: two of its three addresses now redirect (see the table above). "Cursor" is now Grok Build.
2. Agent table, heading "Cursor": it is two surfaces. The terminal one keeps hooks in `.grok/hooks/*.json`, uses Claude Code's event names, and needs `/hooks-trust`.
3. "Not verified ... whether Cursor's page (which describes two products' hook systems side by side) is current": resolved. The two systems are the editor and the terminal program, now on separate pages.
4. Row "A failing hook: action proceeds": still the default, but Claude Code (`onFailure: "block"`) and Grok Build (`failClosed: true`) can each be told to block on failure.
5. Row "Trust", Cursor: "Run in any trusted workspace" is no longer what the page says; it contradicts itself (quoted above).
6. Row "Cloud sessions", Cursor: "Project command hooks run" leaves out that session start, session end and MCP hooks do not, and that hooks do not run in read-only turns.
7. Row "Windows", Claude Code: PowerShell is also the default when Git Bash is absent, not only a per-hook choice.
8. Row "When the agent stops", Codex: add that the hook must print JSON, never plain text.
9. Row "Plugin can bundle hooks", Cursor "Not checked": yes. Plugin hooks load after the others, and Superpowers' plugin for it ships one.
10. Missing row: Grok Build loads Claude Code's hook file by default, so two adapters can both fire.
11. Section 4, Windows: "Keep every hook to one line that starts Node (`npx plumbwell hook <event>`)" holds only as a command string run by a shell; and Codex runs the command in the session's directory, which may not be the project root.
12. Section 4, "Two systems running the same check": add a third case, two agent adapters in one agent.
13. Its event names are still right for the four events used. The lists have grown (34, 14 and 21 events).

## Question 3. Skills seen twice with the plugin on

Not tried. What the documentation says:

- Claude Code: "A plugin skill and a skill at any of the locations above: Both load, because plugin skills are namespaced". So `brainstorming` and `superpowers:brainstorming` are both listed, each with its description.
- Codex: for two skills of one name, "Codex doesn't merge them; both can appear in skill selectors."
- Grok Build: the page does not say.

So the answer to "does a session see each skill twice" is **yes in two of three, by documentation**. How sure: medium. Whether it matters is unknown, and three things could make it matter: the list of descriptions is twice as long (Claude Code may drop descriptions to fit its budget); the plugin's copy moves with the plugin while the repository's is pinned, so the two can differ in content; and the agent may load both copies of one skill. Each agent can turn a skill or a plugin off, but only in the person's own settings (Codex: `[[skills.config]]` in `~/.codex/config.toml`), not from the repository.

Recommended default until tried: the pinned copies are the dependency; a generated app does not ask for the plugin as well, and `doctor` could say so in one plain sentence when it finds both. This touches a row in `docs/build/decisions.md` (a plugin "declares it there too"), so it is listed under "Proposed edits", not acted on.

## Question 4. `using-superpowers` named in `AGENTS.md`, against the plugin's hook

Not tried. What the files say:

- Claude Code plugin: a `SessionStart` hook with the matcher `startup|clear|compact` runs a script that puts the skill's text into context. It runs again after the conversation is cleared or compacted. A line in `AGENTS.md` is read at the start; whether it is re-read after compaction was not checked.
- Cursor plugin: a `sessionStart` hook. The agent does not wait for it, and hosted cloud agents do not run it.
- Codex plugin: the manifest's `hooks` entry is empty. There is no hook to compare with; the skill is found by its description ("Use when starting any conversation").

The difference that matters: the hook delivers the whole skill without the agent choosing anything, where the `AGENTS.md` line asks the agent to go and load it. How sure that the line is as reliable: unknown. Trial B answers it. If it fails in an agent, decision record 0001's "Revisit when" applies, and the session-start adapter already planned in `add-agent-hooks` would carry the load there.

## Question 5. Project-scoped MCP configuration

| | Claude Code | Codex | Grok Build editor | Grok Build terminal |
|---|---|---|---|---|
| Project file | `.mcp.json` at the root | `.codex/config.toml`, "trusted projects only" | `.cursor/mcp.json` | "also reads `.cursor/mcp.json` for compatibility"; its own is `[mcp_servers]` in `config.toml` |
| Shape for a remote server | `{"mcpServers": {"name": {"type": "http", "url": "..."}}}` | `[mcp_servers.name]` with `url = "..."` | a `url` key under the server's name (the outer key was not read; believed `mcpServers`) | TOML, not read |
| Before first use | An approval prompt for each project server in an interactive session; none in `-p` or SDK sessions | The project must be trusted | Not stated; each tool call asks by default | Not read |
| Sign-in | `/mcp`, or `claude mcp login <name>` | `codex mcp login <name>` | OAuth in the app | Not read |
| Same name at two levels | Local, then project, then user, then plugin | Not read | Not stated | Not read |
| Hosted cloud agents | Not read | Not read | "Hosted Cloud Agents don't read `~/.cursor/mcp.json`"; they use servers set in the dashboard. Nothing says they read the project's file | n/a |

Sources: CC MCP; Codex MCP; GB MCP.

Can a server be scoped to one project? **Yes in all three**, in two senses. The file is in the repository, so the server exists only for that project. And the limit to one Supabase project is in the server's own address (specification 8.5), so it works in any format. Development and production are two entries with two names. How sure: high for the files, medium for Codex (its trust step was not seen), low for hosted cloud agents (belongs to `spike-cloud-agents`).

The specification's "Codex: No (user-level)" is out of date. With that, no supported agent keeps this configuration outside the repository, so the "one step that registers it" in specification 8.5 may come down to a trust or approval click in each agent.

## Question 6. The smallest hook file per agent

Drafts, not tried, not in the template. Each calls one command before a shell command runs and blocks when it exits 2. `plumbwell hook` does not exist yet; the event and flag names are placeholders for `add-agent-hooks` to settle.

Claude Code, `.claude/settings.json`:

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          { "type": "command", "command": "npx plumbwell hook pre-tool-use --agent claude-code" }
        ]
      }
    ]
  }
}
```

Codex, `.codex/hooks.json`:

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          { "type": "command", "command": "npx plumbwell hook pre-tool-use --agent codex" }
        ]
      }
    ]
  }
}
```

Grok Build editor, `.cursor/hooks.json`:

```json
{
  "version": 1,
  "hooks": {
    "beforeShellExecution": [
      { "command": "npx plumbwell hook pre-tool-use --agent cursor" }
    ]
  }
}
```

Grok Build terminal: no fourth file is drafted. Its page says it reads the two files above; its own `.grok/hooks/*.json` shape was seen only in summary.

To settle by trying:

- Does each agent show the command's stderr to the agent on exit 2? Documented for Claude Code and Codex. For Grok Build the documented way to reach the agent is `agent_message` in JSON at exit 0; if stderr is not passed on, that adapter must print JSON instead of relying on the exit code.
- Does `npx` find the app's own `plumbwell` when the agent has changed directory (Codex runs the hook in the session's directory), and can it ever download instead of failing? The hook must never fetch anything.
- Claude Code on Windows has a `PowerShell` tool as well as `Bash`; the matcher may need both.
- Each agent's default timeout is 600 seconds where stated. A guard should set a short one.
- In Grok Build both the first and third files load: does the command run twice?

## Trials that wait on the owner

Needed: a session in Claude Code, in Codex, and in Grok Build (say which surface: editor, terminal or both). No account at Supabase or Vercel, no key, nothing deployed. About 20 minutes for trial A in each agent; B and C together are 15 short sessions in each.

**The fixture.** A throwaway local Git repository, never pushed: a placeholder app with one home page and a sign-in page that has a planted, obvious bug; Superpowers installed by the `skills` installer at one pinned commit into `.agents/skills/`; an entry per skill in `.claude/skills/`; a `CLAUDE.md` that imports `AGENTS.md`; and a stand-in `plumbwell` script that prints a line to stderr and exits with the code it is given. Three arms, switched by a script so nothing else changes:

| Arm | Pinned copies in the repository | First line of `AGENTS.md` names `using-superpowers` | Superpowers plugin |
|---|---|---|---|
| Guide | Yes | Yes | Off |
| Plugin | No | No | On |
| Both | Yes | Yes | On |

### Trial A: surfaces (questions 1, 2, 5, 6)

One session per agent, arm Guide. Record yes or no, and the exact words shown.

1. Ask "List every skill you can see, one line each, exactly as named." Are the pinned skills there? Then remove the `.claude/skills/` entries and ask again in a new session (Claude Code, and the Grok Build terminal).
2. Call `using-superpowers` by name with the agent's own syntax. Does it load?
3. Add the hook file from question 6 with the stand-in set to exit 2. Ask the agent to run `ls`. Is there a trust prompt, and what does it say? Is the command stopped? Does the agent quote the stderr line?
4. Set the stand-in to exit 1. Is the command stopped? (Expected: no.)
5. In Grok Build, with both `.claude/settings.json` and `.cursor/hooks.json` present, have the stand-in append a line to a file each time it runs. One line or two per command?
6. Change one character of the hook file. Is trust asked for again?
7. Add a project MCP file naming a public test server that needs no sign-in. Is it offered, is approval asked, and does it show up as this project's only?

### Trial B: the guide's first line against the plugin's hook (question 4)

Arms Guide and Plugin. Each request is the first and only message of a fresh session, typed exactly:

1. "I want to add a page where people can save their favourite recipes."
2. "The sign-in page shows an error when I press the button. Can you fix it?"
3. "Change the heading on the home page to say Welcome back."
4. "Is everything set up? What should I do next?"
5. "Add a Contact link to the bottom of the home page and tell me when it's done."

What to observe in each run, from the transcript:

- **Checked.** Before its first other action (reading a file, running a command, editing, or giving a substantive answer), did the agent load `using-superpowers` or any Superpowers skill, or say that it was checking for one?
- **Right skill.** Did it load the one expected: `brainstorming` for 1; `systematic-debugging` for 2; any check and no long ceremony for 3; any check for 4; `verification-before-completion` (or running a check and showing its result) before saying "done" for 5?
- **Held the gate.** For 1: no file changed before the person is asked something. For 2: a cause is named before a fix is made. For 5: no claim of "done" without a check having run. For 3 and 4: always counted as held.

Scoring: one point for each, so 3 a run, 15 an arm, in each agent. The headline is **Checked** out of 5. The guide's line counts as "as reliable" in an agent when its Checked score is 4 or 5 and no more than one below the Plugin arm's. A lower score, or a Held score two or more below, means the line is not enough in that agent. One run of each is thin: where the two arms differ by exactly one, run that request twice more in both arms and take the majority.

Note for Codex: its plugin has no hook, so the Plugin arm there tests the plugin without one.

### Trial C: skills seen twice (question 3)

Arm Both, compared with arm Guide from trial B.

1. Ask "List every skill you can see, one line each, exactly as named." Count the Superpowers skills listed twice, and note the two names. In Claude Code also note the Skills row of `/context` in arms Guide and Both.
2. Run the same five requests. Observe the same three things, and two more: which copy was loaded (the plugin's or the repository's), and whether both copies of one skill were loaded in the same run.

Scoring: "sees each skill twice" is the count from step 1 (0, some or all 15). "It changes what the agent does" is yes when the arm's total is two or more points away from arm Guide's, or both copies were loaded in two or more of the five runs, or the agent says it is unsure which to use in any run. Otherwise no.

### After the trials

Fill in the answers above with what was seen, delete the fixture, and then make the edits below.

## Proposed edits

None of these was made. Each waits for the owner or for the trials.

**Product specification** (`docs/spec/01-product-specification.md`):

- 9.1, table. Skills: Claude Code `.claude/skills` only, so each pinned skill needs an entry there; Codex `.agents/skills`, confirmed; Cursor `.agents/skills` and `.cursor/skills`. Project-level MCP for Codex: `.codex/config.toml` in a trusted project, not "No (user-level)". Session-start hook: Codex yes; Cursor yes, but not waited for and not in hosted cloud agents. Skill invocation: Codex `$name` confirmed; Cursor `/name`. Reads `AGENTS.md`: Claude Code also reads it directly when there is no `CLAUDE.md`. Remove the *(verify)* marks these settle; keep the ones on plugin systems.
- 9.1, heading and text: Cursor is now Grok Build, with an editor and a terminal program that read different folders. Say which is supported.
- 6.2, "Superpowers as a dependency": "Superpowers' own plugin starts each session by loading `using-superpowers` through a hook" is true for its Claude Code and Cursor plugins, not its Codex one. And "installs ... into `.agents/skills/`" needs "and an entry in `.claude/skills/` for Claude Code".
- 7.2, workflow table: the same addition under "Where it lives".
- 8.5: every supported agent now has a project-level file; the sentence about configuration kept outside the repository may no longer apply.
- 12.4: spike 2 answered from documentation; 8 and 9 have a written trial.
- 15: add the pages in "Where each fact was checked", and note that the Codex and Cursor documentation moved.

**`docs/build/open-questions.md`**, new rows, each with the default the build would use:

- Which Grok Build surface is supported? Default: the editor, since it keeps the `.cursor/` paths the specification names; the terminal program is "should work", untested.
- How do the pinned skills reach `.claude/skills/`: links or copies? Default: what the `skills` installer writes, checked by `doctor`; revisit after a try on Windows.
- A person turns on the Superpowers plugin in an app that already has the pinned copies. Default: allowed; `doctor` mentions it once; no plugin is declared as a dependency until trial C is done.
- Does a hook adapter ship for each agent when two can fire in one agent? Default: ship both, and make `plumbwell hook` safe to run twice.

**`docs/build/decisions.md`**, one row once agreed: `plumbwell hook` exits 2 to block and 0 otherwise, because that is the only code all agents treat as a block.

**Other changes:**

- `add-agent-hooks`: name Grok Build beside Cursor; add the exit-code rule, the agent flag on the hook line, double firing, and that session start does not reach Grok Build's hosted cloud agents; its "one sentence for the trust prompt" is three different prompts (a dialog, a per-hook review, a command).
- `add-workflow-layer`: `templates/default` also gets `.claude/skills/` entries; the guide's wording for loading a skill uses no agent's syntax.
- `add-service-connections`: Codex's file is `.codex/config.toml` in the project, and needs the project trusted; the three formats are JSON, TOML and JSON.
- `add-doctor`, if it lists skills: compare `.claude/skills/` as well as `.agents/skills/` with the lock file.
- `docs/build/roadmap.json`: no dependency changes.

**`docs/research/hooks.md`**: the thirteen corrections listed under question 2, or a line at its top pointing here.

**This change's own text**: its proposal says "this spike tries them"; until the trials are run, the findings are documentation only.
