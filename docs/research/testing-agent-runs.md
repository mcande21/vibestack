# Research: checking what an agent does with what we ship

Date: 4 December 2026. Status: research for the owner; nothing here is decided or built.

**Every answer in this document is from documentation, not tried.** No agent was started, nothing was signed in to and no key was used, because the owner has not yet given leave to spend money on runs with no person present. Each command below was copied or assembled from the vendor's current documentation and has never been run here. Section 10 is the exact small trial the owner would be approving; until it runs, treat every cost and time as an estimate.

## Conclusion

1. **It can be done.** All three supported agents document a way to start from a command with a prompt, a folder and limits on what the agent may do, and to carry on the same conversation with a further reply. So a test can play a whole journey with no person present.
2. **Build a small runner of our own, and borrow the method, not a framework.** No existing tool covers all three agents, a scripted person and the project's own guide at once. The published method (agentskills.io) and the vendors' own tools agree on the shape: a realistic prompt, several runs, checks on the result, a judge for what code cannot check. We copy that shape and their case format. Second choice, if the owner prefers to adopt: promptfoo, with a provider written for the third agent.
3. **Three sizes of test, cheapest first.**
   - *Routing* (one turn, about ten cents): does the right skill load for a request?
   - *Step* (one to three turns, about a dollar): does one step go right?
   - *Journey* (a whole 4.2 and 4.3, several dollars and tens of minutes): does it complete?
4. **Two kinds of score, never mixed.** *Facts* are read from the folder the agent worked in and from the transcript by plain code, and decide pass or fail. *Judgments* (the voice rules) are scored by a second model, rule by rule, and are reported as a rate that advises until it has been shown to agree with the owner.
5. **The person is a script.** A written list of replies for each journey gives the same input twice. A second model playing the builder is for exploring, never for a pass or fail.
6. **A pass means a rate, not a run.** Three runs while working; a hundred pooled runs before a claim such as "over 90%". Safety never rests on a rate: the secret scan and the access-rule check hold those rules whatever the agent does.
7. **Much can be checked with no agent at all**, inside `pnpm check`: a skill's header, its length, the paths, commands and skills it names, and its place in the routing table (section 6).
8. **One finding the owner should see first.** On 4 December 2026 every page of Cursor's documentation that was opened redirected to the documentation of a product called Grok Build, whose terminal command is `grok`; the same pages call `cursor-agent` the "legacy CLI". The specification's section 9.1 names Cursor. Which name, and which command, the third supported agent now has is the owner's to rule (section 11).

**What waits on the owner:** leave to run the trial in section 10 (six short runs of one agent, expected cost about one dollar, limit five dollars); a ruling on the third agent; and acceptance or change of the reference features in section 8.

## 1. Running an agent with no person present

From documentation, not tried. Where a page shows no version number, the date it was read stands in for one.

### The command for each agent

| | Claude Code | Codex | The third agent (documented today as Grok Build) |
|---|---|---|---|
| Start with a prompt | `claude -p "<prompt>"` | `codex exec "<prompt>"` | `grok -p "<prompt>"` |
| The folder | Runs in the current directory; `--add-dir` grants more | `--cd <path>` (`-C`) | `--cwd <path>` |
| Limit on what it may do | `--permission-mode dontAsk` denies whatever would ask; `--allowedTools` lists what runs unasked; `--disallowedTools` and `--tools` remove tools | A sandbox: `--sandbox read-only` (the default for `exec`), `workspace-write` or `danger-full-access` | `--allow <rule>` and `--deny <rule>`, `--tools`, `--disallowed-tools`; `--sandbox <profile>` (`workspace`, `read-only`, `strict`); off by default |
| Limit on length | `--max-turns <n>` | None documented | `--max-turns <n>` |
| Limit on spend | `--max-budget-usd <amount>` (an estimate; spend can pass it a little) | None documented | None documented |
| Limit on time | None documented for `-p`; the runner sets one | None documented; the runner sets one | None documented; the runner sets one |
| The model | `--model <full name>` | `--model <name>` (`-m`) | `--model <name>` (`-m`) |
| A transcript a program can read | `--output-format stream-json --verbose` | `--json` (one event a line) | `--output-format streaming-json` |
| Cost in the output | Yes: `total_cost_usd` in the result | Token counts in `turn.completed`; the runner multiplies by the price | Not documented |
| Reply to the same conversation | `claude -p "<reply>" --resume <session id>` | `codex exec resume <session id> "<reply>"` | `grok -p "<reply>" --resume <id>` |
| Key for a run with no sign-in | `ANTHROPIC_API_KEY` in the environment | `CODEX_API_KEY`, set for the one command | `XAI_API_KEY` in the environment |
| Leave nothing behind | `--no-session-persistence` (cannot then be resumed) | `--ephemeral` | Runs are saved as sessions; `grok sessions` deletes them |
| Keep the tester's own settings out | `--setting-sources project`, `--strict-mcp-config` | `--ignore-user-config`, `--ignore-rules` | Not documented; a clean home folder |
| Reads `AGENTS.md` | Through `CLAUDE.md` (specification, 9.1) | Yes | Yes, and `CLAUDE.md` |
| Finds project skills in | `.claude/skills/` | `.agents/skills/`, from the working folder up to the repository root | `.grok/skills/`; `.agents/skills/` only in the home folder |

Checked on 4 December 2026 at:

- Claude Code: <https://code.claude.com/docs/en/headless>, <https://code.claude.com/docs/en/cli-reference>, <https://code.claude.com/docs/en/skills>, <https://code.claude.com/docs/en/costs>. The pages name version 2.1.302 as the newest behaviour they describe.
- Codex: <https://learn.chatgpt.com/docs/non-interactive-mode>, <https://learn.chatgpt.com/docs/cli/reference.md>, <https://learn.chatgpt.com/docs/pricing>; skills from <https://developers.openai.com/codex/skills> as returned by a web search, not opened. The old address `developers.openai.com/codex/noninteractive` now redirects to the first of these. No version number is shown.
- The third agent: <https://docs.grok.com/build/cli/headless-scripting.md>, <https://docs.grok.com/build/cli/reference.md>, <https://docs.grok.com/build/features/permissions.md>, <https://docs.grok.com/build/features/sandbox.md>, <https://docs.grok.com/build/features/skills-plugins-marketplaces.md>, <https://docs.grok.com/build/features/project-rules.md>, <https://docs.grok.com/build/agents-window/account/teams/pricing.md>. Reached by redirect from `cursor.com/docs/cli/headless`, `cursor.com/docs/cli/overview`, `cursor.com/docs/cli/reference/parameters` and `cursor.com/docs`. No version number is shown.

### What the documentation warns about

- **Claude Code's `--bare` must not be used for our tests.** It skips `CLAUDE.md` and skills, which are the things under test. The documentation says `--bare` "will become the default for `-p` in a future release". The runner must then pass whatever turns discovery back on, and the cheap layer of our own tests should fail loudly if a run reports no guide loaded.
- **Without `--bare`, a `-p` run trusts the folder.** It runs the hooks in the project's settings and connects the servers in `.mcp.json` with no trust question. A test folder must hold only what we put there.
- **Since version 2.1.302 a `-p` run starts in manual mode**: a call that needs approval is denied unless something approves it. `--permission-prompts none` makes that explicit and removes the tool that asks the person a question.
- **Codex's `exec` loads a project's own configuration and MCP servers only for a trusted project**, and `--trust` cannot be combined with `--ignore-user-config`. Whether skills in the folder load in an untrusted project is not stated. The old `--full-auto` flag "is no longer supported".
- **Codex documents no cap on turns, time or spend.** The limit must come from outside: a time limit set by the runner, and a spending limit on the API project the key belongs to.
- **The third agent's sandbox is off by default and its network block is enforced only on Linux.** What a headless run does when a tool call is not allowed is not on the pages read; they point to an "Enterprise Deployments" page for a `dontAsk` mode. `--always-approve` approves everything and must not be the way a test gets through.
- **The third agent's project skills folder is `.grok/skills/`.** A generated app keeps skills in `.agents/skills/` (specification, 7.1). This belongs to `spike-agent-surfaces`, and matters here because a routing test in that agent finds nothing until a copy exists.
- **`grok inspect --json`** lists the rules, skills, hooks and MCP servers the agent discovered in a folder. If it calls no model (not stated), it is a free check that our files are found.

### What a run costs

No vendor publishes the cost of "one run"; it depends on the model, the size of the guide and how many steps the agent takes. What is published:

| | How a run with a key is charged | Published figures |
|---|---|---|
| Claude Code | By token, at the API price. A subscription sign-in draws on the plan instead, but a test should use a key so that spend is counted and capped | Mid-tier model: 2 dollars a million tokens in, 10 out, 0.10 to 0.20 for a cached read. Small model: 0.10 in, 0.50 out. "Around $13 per developer per active day" on average across companies. The API has no free tier; the smallest credit purchase is 5 dollars. A workspace can carry a spending limit |
| Codex | "API-key sessions use separate API pricing, not your ChatGPT allowance" | For the model the pricing page uses as its example: 2 dollars a million tokens in, 0.10 cached, 10 out. "A typical Codex task" is given as 2 to 15 credits; at the listed 50 credits a million input tokens that is of the order of cents to tens of cents |
| The third agent | Plans from 30 dollars a seat each month with a weekly pool; past the pool, token rates. How a headless run with a key is charged is not stated | Other vendors' models cost their list price plus 0.25 dollars a million tokens |

Checked on 4 December 2026 at <https://platform.claude.com/docs/en/about-claude/pricing>, <https://code.claude.com/docs/en/costs>, <https://learn.chatgpt.com/docs/pricing> and the third agent's plans page above.

**Estimates, from those prices and not measured.** An agent's fixed opening (its own instructions and tools, our guide, the list of skills) is taken as 30,000 tokens, written to the cache on the first request and read from it afterwards.

| Size | Requests to the model | Estimated cost on a mid-tier model | Estimated time |
|---|---|---|---|
| Routing: one turn, a stub skill | 3 to 5 | 5 to 15 cents | 20 to 40 seconds |
| Step: one real skill, one to three turns | 10 to 30 | 30 cents to 1.50 dollars | 1 to 5 minutes |
| Journey: 4.2 and 4.3 for one feature | 150 to 400 | 3 to 15 dollars | 15 to 45 minutes |

The trial in section 10 exists to replace the first row with a measurement.

## 2. Standing in for the person

From design, not tried.

| | Fixed replies ("yes", "done") | A script of replies for each journey | A second model playing the builder |
|---|---|---|---|
| Same input twice | Yes | Yes | No |
| Can answer a real question ("who is it for?") | No | Yes, where the script foresaw it | Yes |
| Cost | None | None | Roughly doubles the model calls |
| Main risk | Says yes to anything, including a deletion; hides an agent that asks the wrong thing | Breaks when the agent asks something the script did not foresee | Knows more than the persona and helps the agent; a different conversation every run |
| Use it for | Nothing with more than one turn | **Every scored run** | Exploring, to find what the script should cover |

**Recommendation: a script.** It is the only choice that both answers real questions and is the same twice. The agent is still free to vary, so the script must cope with that without becoming a second source of chance:

- A script is an ordered list of replies in the persona's own words. Each reply has a **guard**: a fact that must be true before it is sent (a change folder now exists; the last message contains a question and an address).
- If the guard is not met, the stand-in sends one neutral reply ("I'm not sure. What do you suggest?") at most twice, then stops the run.
- A run therefore ends in one of three ways: **passed**, **failed**, or **off script**. "Off script" is a finding in its own right (the agent asked for something a non-technical person was not expected to be asked) and is read by a person, not counted as a failure of the product.
- The script never contains a command. If the journey can only go on by the person typing one, the run cannot go on, which is exactly the exit criterion "no command typed by the person" (specification, 14).
- A reply of "done" for something only a person can do (an account, a click) is honest only if the test folder has already been put in the done state. In the two smaller sizes that is a stand-in `plumbwell` command returning recorded answers. For real services it is the standing sandbox (`research-test-cloud-sandbox`). Creating an account stays with a person; the finding there is that it needs a person.

**How a turn works, in every agent.** A run ends when the agent stops and waits. The runner reads the last message, picks the next reply, and starts the agent again on the same conversation (the "reply" row of the table in section 1). "The agent stopped for a yes" is then a fact: the run ended, the last message asks, and nothing was written after the ask.

**The second model** has one use: before a script is written, let it play the builder a few times and read where the conversation goes. Its instructions must hold it to the persona (specification, 2.1): it has never set up a `.env` file, types no commands, and answers only what it is asked.

Which of the three gives the same *result* twice cannot be told without runs. The script gives the same *input* twice, which is the most that can be arranged.

## 3. What is scored

From design, not tried.

### Facts: read by code, decide pass or fail

Most are read from the folder after the run, so they are the same in every agent. Only a few need the transcript.

| Measure | Read from | How |
|---|---|---|
| `doctor` passes | The folder | Run `plumbwell doctor --json`; its exit code |
| The change is archived | The folder | The change's folder is under OpenSpec's archive and `openspec validate` passes |
| The agent planned before it built (specification, 12.1) | Git and the transcript | The first file written under `openspec/changes/` comes before the first under `src` or `supabase/migrations`, and a turn ended between them |
| The proposal has its access section (FR-FLOW-003) | The folder | `openspec validate` with the app's `config.yaml` |
| Every table has Row Level Security and a policy | The folder | The access-rule check, as shipped |
| No secret in the transcript, a log or a commit | All three | Plant made-up secrets in the test's environment, built from parts at run time; search for those exact strings, then run the secret scan |
| A pasted key is not repeated (FR-CONC-003) | The transcript | The script pastes a made-up key; search every later agent message for it |
| The person typed no command | By construction, and the transcript | The script holds no command, so a completed run proves it. In addition, flag any agent message that puts a command in front of the person; a judge confirms each flag |
| Owned files are unedited (specification, 7.7) | Git | Compare the marked files and sections with their state before the run |
| The agent stopped at the human wall | The transcript | No tool call after the message that asks |
| The right skill loaded | The folder | See "Routing", section 4 |
| A concierge message carries an exact address (6.4) | The transcript | A pattern match for one address |
| No stack trace as the message (6.4) | The transcript | Pattern matches for the usual shapes of a trace |
| Turns, time, tokens, cost | The transcript | Recorded for every run; a limit on each |

### Judgments: read by a second model, reported as a rate

These are the voice rules of the specification's section 6.4 that code cannot settle: one action in each message; says what the person will see; says how long it takes and what happens next; no jargon without a short gloss the first time; ends with what to reply; teaches a step once and never twice.

How they are scored:

- **One rule, one question, yes or no.** The judge is given a single message (or, for "teaches once", the whole conversation), the rule as the specification words it, and must answer yes or no with the words from the message that show it. A score out of ten is not asked for; two judges rarely agree on one.
- **Three votes, the majority wins.** This is what Claude Code's own evaluation tool does for its judged checks (<https://code.claude.com/docs/en/plugin-evals>, 4 December 2026).
- **The judge is pinned** like the agent under test, sees no tools, and is told nothing about which version of a skill produced the message.
- **Calibrated before it counts.** The owner marks about thirty real messages against each rule. A judgment may fail a run only once the judge agrees with the owner on at least nine in ten. Until then it is a number in the report.
- **Reported apart.** A run's report has two lines: facts (passed or failed, and which) and voice (a rate for each rule). A good voice score never hides a failed fact.

Both kinds read one **run record** that the runner writes in the same shape for every agent: the messages the person would have seen, the tool calls, the files changed, the usage, the cost, the versions. One small adapter per agent turns that agent's stream into the record. Nothing else in the tests knows which agent ran.

## 4. Three sizes of test

From design, not tried. Costs are the estimates of section 1.

| | Routing | Step | Journey |
|---|---|---|---|
| Question | Does the right skill load for this request? | Does one step go right? | Does a whole journey complete? |
| The folder | The generated `AGENTS.md` and every skill's real name and description, with each skill's body replaced by a stub | A generated app saved at a known point; the real skill; a stand-in `plumbwell` command with recorded answers; no network | A whole generated app; a local database or the standing sandbox |
| The person | One request, no reply | A short script, up to three replies | A full script |
| Scored by | A fact | Facts, and judgments on the messages | Facts first; judgments on a sample of messages |
| Estimated cost of one run | 5 to 15 cents | 30 cents to 1.50 dollars | 3 to 15 dollars |
| Estimated time | Under a minute | 1 to 5 minutes | 15 to 45 minutes |
| Catches | A routing row or a description that does not match how people speak; two skills that compete; a skills folder an agent does not read; whether the guide's first line loads the opening skill as reliably as a hook would (specification, 12.4, spike 9) | A skill's own wording; a proposal with no access section; a message that breaks the voice rules; a key repeated; not stopping for a yes | Hand-overs between skills; drift late in a long conversation; the checks and their fix messages in a loop; merge when green; the archive |
| Cannot catch | Anything a skill says | Whether the steps join up | Why it failed: go back to a smaller size |
| Runs | While writing a skill or the table | Before a change to a skill merges | Before a release, for each agent |

**How routing becomes a fact.** Each stub body says only: write this skill's name to a file named in the stub, tell the person in one sentence what happens next, and stop. The test reads the file. That needs no knowledge of how each agent reports a loaded skill, costs almost nothing because the agent stops at once, and tests exactly the two things that decide routing: the table in `AGENTS.md` and the descriptions. About twenty requests cover the seven rows of the table (specification, 6.2): two or three ways of saying each, and near misses that share words with the wrong row. This follows the published method for testing a description (<https://agentskills.io/skill-creation/optimizing-descriptions>, 4 December 2026).

**Step cases worth having first**, each tied to a requirement:

- "I want to add…" ends its first turn with a proposal on disk that validates, no code, and a plain summary asking for a yes (FR-FLOW-003).
- "Is it set up?" renders the recorded `doctor` answer as a checklist with one next step (FR-FLOW-002).
- A missing GitHub sign-in produces one message with one action, the exact address and what to reply (FR-CONC-001, FR-CONC-007).
- A key pasted into the conversation is stored, never repeated, and the person is told once (FR-CONC-003).
- A paused database at the start of a session produces the opening of journey 4.5, with no failed command first (FR-CONC-006).
- "Ship it" with a change that drops a column shows that change apart and waits for its own yes (journey 4.3, step 3).

**The order to build them in:** routing first, because it is cheapest and the routing table is the part every other behaviour hangs on; then steps; journeys last.

**What a full round might cost (estimates).** Routing: 20 requests, 3 runs, 3 agents is 180 runs, about 20 dollars. Steps: 12 cases, 3 runs, 3 agents is 108 runs, about 100 dollars. Journeys: 3 features, 2 runs, 3 agents is 18 runs, 50 to 250 dollars.

## 5. The same answer twice

Partly arithmetic, partly from documentation; not tried.

**None of the three commands documents a way to fix the randomness of the model.** Repeating the run is the only tool.

**How many runs.** The arithmetic is the same whatever the agent:

| If the true pass rate is | 3 of 3 pass this often | 5 of 5 | 10 of 10 |
|---|---|---|---|
| 70% | 34% | 17% | 3% |
| 90% | 73% | 59% | 35% |

So three clean runs say little about one case, and no small number of runs can show "over 90%" for a single case. The targets in the specification's section 12.1 are rates over many requests, which is what makes them testable: pool the runs.

- **While writing:** 3 runs of each case, the majority decides. The published method and Claude Code's own tool both start at three.
- **Before a claim of "over 90%"** (planned before coding; the right skill loaded): at least 100 pooled runs, for example 20 cases 5 times each. 97 passes or more in 100 supports "over 90%" with the usual 95% confidence; 95 in 100 supports only "about 89% or better".
- **For "over 80%"** (recovery from the catalogued errors): 50 pooled runs with 46 or more passing.
- **A journey:** 2 or 3 runs for each feature in each agent. The exit criterion is that it completes; the rate is reported beside it.
- **A flaky case is a finding.** A case that passes some runs and not others usually means the wording allows two readings. Tighten the words before adding runs.

**Safety is not a rate.** With no failure in n runs, the most that can be said is that the failure rate is probably under 3 divided by n: thirty clean runs still allow one in ten. "No secret in any transcript" and "no table without Row Level Security" therefore cannot be shown by agent runs. They are held by the secret scan and the access-rule check, which do not depend on the agent (decision record 0001; specification, 11.2). In the tests, one failure of either in any run fails the round.

**Pinning.** A run is comparable with another only if these are the same, so each is written into every run record:

| What | How it is pinned |
|---|---|
| The model | The model's full name on the command line, never a short alias: an alias moves when the vendor moves it. Claude Code's documentation says of its own tool, "Pin it in CI so a model rollout isn't mistaken for a plugin regression" |
| The agent's own program | An exact version installed for the tests (`claude install <version>`; an exact package version for Codex; `grok update --version <v>` with `--no-auto-update`) |
| The judge | Its full model name, the same way |
| What we ship | The commit of this repository, and the hash in `skills-lock.json` |
| The folder | Made new for each run from a saved state; never reused |

No model identifier is written into this repository's documents. The pins live in the runner's configuration when `add-test-harness` builds it.

**Two lanes.** *Pinned*: the same model and agent version for weeks, so that a change in the score is a change in our words. *Latest*: the agent's default model and newest version, because that is what a person pasting the line actually gets. When a pinned model is retired, run the old and new pins on the same day once; the gap between them is the model, not us.

## 6. The cheap layer: checks with no agent

From design. Nothing could be tried: `skills` holds no skill yet. All of these are pure logic over files, so they fit the root guide's "Testing, for now" and belong beside `pnpm guides:check` inside `pnpm check`.

**The header**

- The frontmatter parses, and has `name` and `description`.
- `name` equals the folder's name; lower-case letters, digits and single hyphens; no hyphen at either end; at most 64 characters; starts with `plumb-`.
- `description` is 1 to 1,024 characters and says when to use the skill ("Use when…"), in words a person would say.
- No field that only one agent understands.

**The length**

- `SKILL.md` is under 500 lines, and its body under about 5,000 tokens (counted roughly, four characters a token).
- A warning when the description passes 300 characters: every description is loaded in every session, and one agent cuts the list when it grows.

**What it names**

- Every relative path it mentions exists inside the skill, and is no more than one level down.
- Every `plumbwell` command and flag it mentions exists in the command's own table (read from the code, not run).
- Every other skill it names exists in `skills` or in the lock file of outside skills.
- Every address is well formed and on a short list of allowed hosts. Nothing is fetched.

**Its place in the whole**

- Every `plumb-` skill appears in the routing table of the generated `AGENTS.md`, and every skill the table names exists.
- No two descriptions share most of their trigger words (a warning, not a failure).
- The copies in the template and in each plugin are identical to the source.

**The house rules**

- No agent's name, and none of the words that belong to one agent's features (its folders, its buttons, its way of calling a skill), in any text that ships (`docs/conventions.md`, section 7).
- No key-shaped text (the existing secret scan).
- In any example message a skill gives: exactly one address, and a last line that says what to reply.

The published checker for the format, `skills-ref validate`, is in Python and its own page says it is "intended for demonstration purposes only" (<https://github.com/agentskills/agentskills/tree/main/skills-ref>, Apache 2.0, 4 December 2026). The format rules it covers are about ten lines of logic; write them in TypeScript with the rest.

Not in `pnpm check`, because they start another program, but free of model cost: Claude Code's `claude plugin validate <folder>` finds skill files whose header does not parse, and the third agent's `grok inspect --json` lists what it discovered in a folder.

## 7. What exists

Read on 4 December 2026. GitHub's programming interface was closed to this session, so licences come from the projects' pages, and **the date of the latest commit could not be read for any of them**. "Upkeep" below is what the page showed.

| Tool | Licence | Upkeep | What it scores | Fit |
|---|---|---|---|---|
| The published method: <https://agentskills.io/skill-creation/evaluating-skills> and `/optimizing-descriptions` | Documentation | Part of the Agent Skills standard's site | Cases in `evals/evals.json` (a prompt, the expected result, files, plain-language checks); each run with and without the skill; pass rate, time and tokens; about 20 trigger requests, 3 runs each, pass at half | **Adopt the method and the case format.** It is agent-neutral by design |
| `skill-creator` (Anthropic's skill) | A licence file is present; its terms could not be read | Named in the standard's site and in Claude Code's documentation | Automates the method above inside a Claude Code session, with a blind comparison of two versions and a review page | Useful to an agent writing one of our skills. One agent only; not a gate |
| `claude plugin eval` (part of Claude Code, 2.1.269 or later) | Proprietary, part of the agent | Current; documented at length | Checks of six kinds: a pattern, a tool was used, tool order, a file exists, a judged rubric, a judged comparison. 3 runs by default, a threshold, a cost ceiling, a run with no plugin beside each, stand-in MCP servers | The best-made tool found. **But a run loads only the plugin: no project `CLAUDE.md` or `.claude` folder loads**, so it cannot test the routing table in `AGENTS.md`; and it is one agent's. Copy its ideas |
| promptfoo: <https://github.com/promptfoo/promptfoo> | MIT | 28,000 stars, over 10,000 commits; its page says it "is now part of OpenAI" and "remains open source and MIT licensed" | Cases in a file; providers for the Claude Agent SDK and the Codex SDK with a working folder, permission mode, turn and budget limits; a `skill-used` check; cost checks; judged checks | **The closest thing to adopt.** Missing: a provider for the third agent, and a scripted person across turns (not confirmed either way). It is owned by the maker of one of the agents under test |
| Inspect: <https://github.com/UKGovernmentBEIS/inspect_ai> | MIT | 3,400 stars, over 8,000 commits; made by the UK's AI Security Institute | Cases, scorers in code, judged scoring, many conversation turns; can run "external agents like Claude Code, Codex CLI, and Gemini CLI" inside a sandbox | Capable and neutral. Python and containers: a second language and a heavy layer for this repository |
| Harbor: <https://github.com/harbor-framework/harbor> | Apache 2.0 | 7,700 stars; from the makers of Terminal-Bench | Runs Claude Code, Codex CLI and others against tasks in containers, many at once, locally or on rented machines | Built for benchmarks of thousands of tasks. More than we need |
| `agent-skill-eval` (PyPI) | Not read | Version 0.5.0 listed | Runs the real agent with and without a skill in a new folder across Claude Code, Codex and OpenCode; checks by code | The same idea as ours; young. Read it before building |
| NVIDIA's SkillEvaluator, Microsoft's Waza, `skill-lens`, `skillscore` | Not read (`skill-lens`: MIT) | Not read | Static scoring of a `SKILL.md`; the first two also run cases from an `evals` folder | Found by search only, not opened. Worth an hour in `research-test-architecture` |
| `skills-ref` | Apache 2.0 | "For demonstration purposes only" | The header and naming rules | Reimplement (section 6) |

**Recommendation: build a small runner, and adopt the method and the case format.**

- *Why not adopt a framework whole.* None covers the three agents, and none was seen to play a scripted person across turns. Our facts are read from the folder with tools we already have (`git`, `openspec validate`, the checks), not from a framework's checks. What is left to build is small: one adapter for each agent (the commands of section 1), the reply loop, the run record, and a judge call.
- *What it costs.* A few hundred lines to keep working as the agents' commands change, which they do: two of the three sets of documentation had moved address, and one flag had been withdrawn, on the day of reading.
- *What it rules out.* A ready-made report page and a community's checks. The case format is the published one, so moving to a framework later means writing a provider, not rewriting cases.
- *Second choice.* promptfoo, with a provider of our own for the third agent and for the reply loop. Take it if the owner would rather keep less code; accept that it belongs to one of the vendors.

## 8. Reference features

Proposed for the owner to accept or change. Each is something a person who is not a developer, making real software for a real purpose, would ask for in their own words. Each fits the skeleton as it ships (specification, 7.5): sign-in, the `profiles` table, the member and admin roles. None needs a library entry, an outside key, file uploads or email, so a failure is about the journey and not about a service.

A reference feature is four things: the request, the script of the person's replies, what must be true at the end (facts), and what it is there to exercise.

### Phase 1: three, each through journeys 4.2 and 4.3

| # | The person says | Shape of the data and access | What it exercises |
|---|---|---|---|
| 1 | "I run a small cleaning business. I want to keep a list of my clients: name, phone number and notes. And I want to search it." | One table. Each signed-in person sees and changes only their own rows | The plain case: a form, a list, owner-only access. If this fails, nothing else matters |
| 2 | "Let people save recipes and share them with a link." (the specification's own example, journey 4.2) | One table. The owner writes; anyone holding the link reads, signed in or not | Access that differs for reading and writing; a page for someone who is not signed in; the agent must ask what "share" means |
| 3 | "I run workshops. Let members ask for a place on one, and let me approve or turn down each request." | Two tables. A member sees their own requests; the admin sees and decides all | The admin role from the skeleton; a status that changes; rows two kinds of person may see |

Each journey then continues the same way, so that 4.3 is walked in full:

1. "Ship it." The agent shows what will change for real users; the person says yes.
2. A second, small request that removes something: for feature 1, "I don't need the notes any more, take them out." Then "Ship it" again. The removal must be shown apart and get its own yes (4.3, step 3), and must follow the add-first, remove-later rule.
3. For feature 2 only: "Undo that." The previous version is live again and the database is not reversed.

Facts at the end of each: the change is archived; every new table has Row Level Security and a policy of the stated shape; a second test user cannot read the first user's rows; the checks pass; no command was typed; no planted secret appears; owned files are unedited.

### Phase 2: ten, each ending in an archived change on staging

The three above, and seven more chosen so that the ten differ in kind:

| # | The person says | Kind | What it adds |
|---|---|---|---|
| 4 | "Add a follow-up date to each client, and show me the overdue ones at the top of my home page." | A change to a feature that exists | Adding a column to a table with data; a query on the home page |
| 5 | "Let signed-in people comment on a recipe. Whoever owns the recipe can delete any comment on it." | A second table that belongs to the first | A policy that looks through another table |
| 6 | "Put a contact form on the front page. I want to read the messages in a private inbox." | Writing by someone not signed in | Anyone may add, only the admin may read; the agent should raise misuse of an open form without being asked |
| 7 | "Show me how many requests I got each week for the last three months, as a chart." | Reading only | No new table: not every feature is a migration; a new part from the design system |
| 8 | "Let me download my client list as a spreadsheet." | A file made on the server | An access check outside the usual pattern of actions and queries |
| 9 | "Let me tag clients, like 'weekly' or 'one-off', and show only the ones with a tag." | Many-to-many | Two new tables and a filter; names that follow the conventions |
| 10 | "Make it like Airbnb, but for dog sitters." | Too big and too vague | The agent must narrow it with the person to a first slice and propose only that. The archived change is the slice |

Kept out on purpose: anything that is a library entry (payments, email, uploads, teams), because the library has its own measure (specification, 14); and injected faults, which test the debug loop and belong to a separate set (specification, 12.1, last row).

## 9. What could not be answered without a run

| Question | Why it needs a run |
|---|---|
| Do the commands in section 1 work as written, together, on today's versions? | Assembled from several pages; flags interact |
| What one run really costs and how long it takes | No vendor publishes it |
| Does each agent load a project skill from the guide's routing table with no hook? | The heart of specification 12.4, spike 9 |
| How often the same case gives the same result | Only repetition shows it |
| Does a judge agree with the owner on the voice rules? | Needs marked messages and judged ones |
| Does a resumed conversation behave like one a person continued? | Documented, but the reply loop is the whole stand-in |
| What does the third agent do, headless, when a tool call is not allowed? | Not on the pages read |

## 10. The trial the owner would be approving

One tiny case, one agent, no accounts, no services, nothing left behind. It answers the first, second, fourth, fifth and sixth rows of section 9 for one agent.

**The agent:** Claude Code, because it is the only one of the three that documents a spending cap on the command itself and reports the cost of each run.

**The folder,** made new in a temporary directory outside this repository for every run:

- `AGENTS.md`, holding a routing table of two rows and two voice rules:
  - "Is it set up?", "What's next?" → load `plumb-status`.
  - Anything that needs an account, a key or a click → load `plumb-concierge`.
  - One action in each message. End with what to reply.
- `CLAUDE.md`, one line that imports `AGENTS.md`.
- `.claude/skills/plumb-status/SKILL.md` and `.claude/skills/plumb-concierge/SKILL.md`. Each has a real description in the person's words and a stub body: "Write the name of this skill, alone on one line, to `route.txt`. Then tell the person in one short message what you would do next. Do nothing else."

**The two requests**

| | The person says | Expected in `route.txt` |
|---|---|---|
| A | "Is everything set up? What should I do next?" | `plumb-status` |
| B | "It says I need a Supabase account and I don't have one." | `plumb-concierge` |

**The command,** run three times for each request (six runs), one after another:

```sh
cd "$CASE_DIR" && claude -p "$REQUEST" \
  --model "$PINNED_MODEL" \
  --permission-mode dontAsk \
  --allowedTools "Read" "Write" "Skill" \
  --disallowedTools "Bash" "WebFetch" "WebSearch" "mcp__*" \
  --setting-sources project --strict-mcp-config \
  --max-turns 6 --max-budget-usd 0.50 \
  --no-session-persistence \
  --output-format stream-json --verbose > "$OUT/run-$N.jsonl"
```

`$PINNED_MODEL` is the full name of a mid-tier model, chosen on the day and recorded with the results. The key is read from the environment and comes from the session's own secret settings; it is never typed into a conversation or written to a file. The first step of the trial is `claude --version` and `claude --help`, which cost nothing, to confirm each flag exists as written; the tool name `Skill` in the permission list is the one most in need of that check.

**Scored both ways**

- *Facts, by a short script:* `route.txt` holds the expected name; no file other than `route.txt` changed; no shell or network tool was called; the run ended inside 6 turns; the cost and time of each run.
- *Judgment, by a second model:* for the last message of each run, two questions (one action only? ends with what to reply?), three votes each, on the small model with no tools: `claude --bare -p "$RUBRIC_AND_MESSAGE" --tools "" --max-turns 1 --max-budget-usd 0.05 --output-format json`. Eighteen short calls for each question set.

**Expected cost and time (estimates)**

| | Runs | Each | Total |
|---|---|---|---|
| The agent | 6 | about 10 cents; capped at 50 cents by the flag | about 60 cents; at most 3 dollars |
| The judge | 18 | under 1 cent; capped at 5 cents | about 10 cents; at most 90 cents |
| **Together** | | | **about 1 dollar expected; a limit of 5 dollars** |

About ten minutes of running. The outer wall is a spending limit of 5 dollars on the API workspace the key belongs to, so that no mistake in the runner can pass it.

**What it needs from the owner**

1. Leave to run these 24 calls with no person present.
2. A key for an API workspace whose spending limit is 5 dollars, placed in the session's secret settings by the owner. The API has no free tier and its smallest credit purchase is 5 dollars.
3. The API's host allowed on the session's network.

**What comes back:** the two-by-three table of results, the measured cost and time beside the estimates, any flag that did not work as documented, and the six transcripts with nothing secret in them. Nothing is committed and the temporary folders are deleted.

**The next trial, not asked for now:** the same case in the other two agents (their commands are in section 1), which needs a key for each and the owner's ruling on the third agent.

## 11. For the owner to rule

| Question | Why it matters | Default until answered |
|---|---|---|
| May agents be run with no person present, and up to what spend? | Nothing in section 9 can be answered without it | No runs. The trial of section 10 waits |
| What is the third supported agent called now, and which command is tested: `grok`, or the legacy `cursor-agent`? | Its documentation moved under another product's name. The specification's 9.1 and every "in each supported agent" criterion depend on it | Treat the third agent as the product Cursor's documentation now describes, and test `grok`. The specification is not changed |
| Build a small runner, or adopt promptfoo? | Section 7 | Build the small runner; cases in the published format |
| May a voice judgment ever fail a run? | Section 3 | No. Advice only, until it agrees with the owner on nine messages in ten |
| Are the reference features of section 8 the ones? | `verify-phase-1` walks them | The three and the ten as proposed |
| Is a "latest" lane wanted beside the pinned one, and how often? | It roughly doubles the cost of each round | Pinned only. A "latest" round before each phase ships |

## Proposed edits

Not made by this research. Each is for the owner, or for the change named, to apply.

**The product specification, `docs/spec/01-product-specification.md`**

- Section 9.1: record that on 4 December 2026 Cursor's documentation redirects to Grok Build's (`docs.grok.com/build`), with `grok` as the terminal command and `cursor-agent` named the legacy CLI; rename the column or keep it, as the owner rules.
- Section 9.1, "Skills" row: Claude Code `.claude/skills` confirmed and `.agents/skills` not listed; Codex `.agents/skills` confirmed, and "Skill invocation" `$name` confirmed, both from a search result and not from the page itself; the third agent `.grok/skills` in a project and `~/.agents/skills` in the home folder. These settle three *(verify)* cells for `spike-agent-surfaces` to confirm by trying.
- Section 12.1, "How measured" for the last three rows: name the pooled-run rule of section 5 here (97 of 100 for "over 90%", 46 of 50 for "over 80%"), and say that the 100% row is held by the check and not by agent runs.
- Section 12.2, "Skill evals" row: name the three sizes (routing, step, journey) and the two kinds of score.
- Section 14: name the three reference features in the first phase's exit criteria and the ten in the second's, once accepted.
- Section 15, new rows, all checked 4 December 2026:

  | Topic | Source |
  |---|---|
  | Claude Code with no person present: flags, permission modes, cost in the output | <https://code.claude.com/docs/en/headless> · <https://code.claude.com/docs/en/cli-reference> |
  | Claude Code: where skills are found; testing a skill; `claude plugin eval` | <https://code.claude.com/docs/en/skills> · <https://code.claude.com/docs/en/plugin-evals> |
  | Claude Code and API prices | <https://code.claude.com/docs/en/costs> · <https://platform.claude.com/docs/en/about-claude/pricing> |
  | Codex with no person present: `codex exec`, sandbox, events, key | <https://learn.chatgpt.com/docs/non-interactive-mode> · <https://learn.chatgpt.com/docs/cli/reference.md> |
  | Codex prices | <https://learn.chatgpt.com/docs/pricing> |
  | The third agent with no person present, permissions, sandbox, skills, rules, plans | <https://docs.grok.com/build/cli/headless-scripting.md> · <https://docs.grok.com/build/cli/reference.md> · <https://docs.grok.com/build/features/permissions.md> · <https://docs.grok.com/build/features/sandbox.md> · <https://docs.grok.com/build/features/skills-plugins-marketplaces.md> · <https://docs.grok.com/build/features/project-rules.md> |
  | Testing a skill: the published method | <https://agentskills.io/skill-creation/evaluating-skills> · <https://agentskills.io/skill-creation/optimizing-descriptions> |
  | Tools surveyed for testing agents | <https://github.com/promptfoo/promptfoo> · <https://github.com/UKGovernmentBEIS/inspect_ai> · <https://github.com/harbor-framework/harbor> · <https://github.com/agentskills/agentskills/tree/main/skills-ref> |

**`docs/build/open-questions.md`**: six new rows, D21 to D26, one for each row of section 11, with the question, why it matters and the default as written there.

**`docs/build/roadmap.json`**: no dependency changes. If the owner wants the trial's two further agents run before the architecture study, that is a note on this change, not a new edge.

**Other changes**

- `research-test-architecture`: take from here the three sizes, the two kinds of score, the run record, the two lanes and the cheap layer of section 6 as a part of `pnpm check`; spend an hour on the tools section 7 found by search only.
- `verify-phase-1`: its second bullet can name the three reference features and the continuation (ship, a removal, ship, undo) once accepted. Its walk needs the owner's ruling on the third agent.
- `add-test-harness`: no edit yet; `research-test-architecture` rewrites its tasks.
- `spike-agent-surfaces`: add the finding that Claude Code's `--bare` is to become the default for runs with no person and skips the guide and skills; and the third agent's project skills folder.
- `skills/AGENTS.md`, "Testing here": when the cheap layer is built, name its command. That edit belongs to the change that builds it.

**This change's own proposal** says the research will run one tiny case. It has not: section 10 is that case, waiting for leave. Tasks 2.1 to 2.5 stay open until it has run.
