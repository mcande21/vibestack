# What each cloud agent allows

First pass of the spike `spike-cloud-agents`, written on 4 December 2026. It holds what could be learned without the owner's accounts and sessions: the current documentation, and what can be seen from inside the one cloud session this was written in (Claude Code on the web). **No sign-in, deploy, push or pull request was tried.** Those wait on the owner and are listed at the end.

Every finding carries one of three marks:

- **Documentation**: from documentation, not tried. The page and the date are given.
- **Tried here**: tried in one cloud environment, the session this was written in. Nothing here says what another agent does.
- **Tool text**: the tool was installed here and its help or its built-in messages were read; the flow itself was not run. Stronger than a documentation page, weaker than a trial.

Versions read: GitHub command-line tool 2.89.0, Supabase command-line tool 3.5.0, Vercel command-line tool 68.6.0, git 2.43.0, Node.js 22.23.5, npm 10.9.9.

## Conclusion

The cloud-first design looks workable, but four of its assumptions are wrong or at risk, and one of them is certain.

1. **Supabase's sign-in by link does not work in a cloud agent. (Tool text; sure.)** `supabase login --no-browser` prints a link and then asks the person to type a verification code back into the terminal. With no terminal it refuses and asks for a token. In a cloud agent the only road is a personal access token placed in the agent's settings. The specification (8.1 step 2, 9.2) treats the token as the exception; for Supabase it is the rule.
2. **A cloud agent cannot make the person's GitHub repository. (Documentation and tried here; sure for one agent.)** In Claude Code on the web the agent reaches GitHub only through a proxy that serves the repositories attached to the session, and the documentation tells a person starting a new project to create a repository on GitHub first. Journey 4.1 has the app scaffolded and deployed (steps 3 to 5) before GitHub (step 6). In a cloud agent the order is the other way round: the repository comes first, or the work has nowhere to go when the machine is thrown away.
3. **Database migrations may not get out of a cloud agent at all. (Tried here; one attempt, moderately sure.)** A plain connection to a Supabase database pooler on the Postgres ports was refused from this container, though its network is set to allow everything. Web requests to the same host went through. If that holds, `supabase db push` and anything else that speaks to Postgres directly fails in this agent, and set-up step 7 needs a road that goes over HTTPS (Supabase's management interface or its MCP server).
4. **Default network rules block Supabase and Vercel in two of the three agents. (Documentation; sure.)** Claude Code on the web starts at a "Limited" level whose default list has npm and GitHub but no Supabase or Vercel host. Codex cloud blocks all network access while the agent works unless the person turns it on, and its preset list has neither. Both the temporary deploy and set-up therefore begin, for most people, with one step the person must do in a settings screen. `doctor` naming the blocked hosts is not a nicety; it is the first thing most people will meet.

What looks fine:

- **GitHub and Vercel sign in by a link and a code** the person opens on their own device (device flow). GitHub's code lives 15 minutes. Whether Vercel's completes with no terminal is untested.
- **Pushing a branch and opening a pull request** are part of what every one of the three agents does itself. Plumbwell should use that and not its own `gh` calls: in this environment `gh pr` and `gh auth status` both fail by design.
- **The tools install from npm alone.** Both command-line tools installed here in 11 seconds with no download from GitHub.
- **Telling a cloud agent from a laptop needs no agent's name**: no terminal on standard input, no display, no way to open a browser, an outbound proxy. The vendor tools already detect agents from a shared, published set of variable names.

Two smaller findings that change wording: the three cloud agents keep secrets in three different shapes, and one of them (Codex cloud) removes its "secrets" before the agent starts work, so a token there has to be an ordinary environment variable; and none of the three documents a link that shows a running app from the agent's machine to the person, so the deployed address is the real answer to "see the app", not the fallback.

## The questions

### 1. Sign-in by a link, with no browser on the agent's machine

| Tool | Can it? | What it does | Mark |
|---|---|---|---|
| GitHub command-line tool | Yes, but not needed | Device flow: prints a code of 8 characters with a hyphen and the address `github.com/login/device`; the code lives 900 seconds (15 minutes). Also reads a token from `GH_TOKEN`, or from standard input with `--with-token` | Documentation: GitHub's "Authorizing OAuth apps", device flow. Tool text: `gh auth login --help`, 2.89.0 |
| GitHub, in Claude Code on the web | Not needed and not useful | The agent's own connection supplies access. `gh` reads `GH_TOKEN`, which holds a placeholder that a proxy swaps for the real credential outside the machine. `gh auth status` reports the token invalid, though `gh api` calls succeed | Documentation: `code.claude.com/docs/en/cloud-environments`, "Work with GitHub issues and pull requests". Tried here: exit codes only |
| Supabase command-line tool | **No** | `--no-browser` prints "Here is your login link, open it in the browser", then prompts "Enter your verification code:". With no terminal: "Cannot use automatic login flow inside non-TTY environments. Please provide --token flag or set the SUPABASE_ACCESS_TOKEN environment variable." The link's lifetime is not documented | Tool text: 3.5.0, help and built-in messages. Documentation: `supabase.com/docs/reference/cli/supabase-login` says the same of the token and of where it is stored (the system keyring, else a plain file under the home folder) |
| Vercel command-line tool | Probably | Device flow: it asks Vercel for a device code and prints "Visit" with an address that already contains the code, then waits. `vercel login` takes no flags now. Non-interactive mode is on by default "when an agent is detected". Where nobody can complete it, the documentation says to use a token in `VERCEL_TOKEN`. The code's lifetime is set by the server and not documented | Tool text: 68.6.0. Documentation: `vercel.com/docs/cli/login` (last updated 14 November 2026) |
| Supabase MCP server | Yes, two ways | OAuth in a browser by default; a personal access token in an `Authorization` header is documented for places with no browser. The page warns that not every client can send a header | Documentation: `supabase.com/docs/guides/getting-started/mcp` |
| Vercel MCP server | OAuth only | No token road is documented. Clients must be on Vercel's list or identify themselves by a metadata document; the person approves each connection | Documentation: `vercel.com/docs/agent-resources/vercel-mcp` (last updated 15 September 2026) |
| GitHub MCP server | Yes, two ways | Hosted at `api.githubcopilot.com/mcp/`; OAuth, or a personal access token in a header | Documentation: the README of `github/github-mcp-server` |

How sure: the Supabase answer is sure. The Vercel answer needs one trial (does the wait finish with standard input not a terminal, and how long does the code live). MCP sign-ins are run by the agent, not by Plumbwell (decision record 0011); in Claude Code on the web they are "connectors" whose traffic goes through the vendor's servers, and a session waiting for such a sign-in counts as idle and can expire.

Not tried: every sign-in.

### 2. Where a secret is kept, how the person places it, how a command reads it

| Agent | Where | How the person places it | How a command reads it | Next session |
|---|---|---|---|---|
| Claude Code on the web | Two places on a "cloud environment". **Environment variables**: plain text, readable by anyone who uses the environment. **Network secrets**: a key tied to named hosts, added by a proxy after the request leaves the machine; the value never enters the machine and cannot be viewed again | The environment's settings (edit the environment, then the variables box or the "Network secrets" row). The agent can also raise a form the person fills in; the value never passes through chat | A variable: as an ordinary environment variable. A network secret: **it cannot be read at all**; requests to the listed host simply arrive authenticated | Kept. A changed variable reaches a running session only when its machine is next restored or rebuilt |
| Codex cloud | On an "environment": **environment variables**, present throughout; **secrets**, with extra encryption, "only available to setup scripts" and removed before the agent starts work | The environment's settings | A variable: as an environment variable. A secret: only inside the set-up script | Kept. Changing either clears the cached container |
| Cursor cloud agents | Per person or team: **Environment Variable**, **Runtime Secret** (an environment variable whose value is replaced with a redaction mark in results, transcripts and commits) and **Build Secret** (image build only) | A secrets page in the dashboard or settings | As an environment variable | Kept. "Secrets are injected when an agent starts"; a running agent does not pick up a new one |

Marks: all Documentation, not tried. Sources: `code.claude.com/docs/en/cloud-environments` ("Set environment variables", "Add network secrets"); the Codex "cloud environment" page; the Cursor cloud agent page and its "security and network" page. The Codex and Cursor addresses have moved: see "Sources".

Tried here: this environment has no variables and no network secrets of the owner's own; only the names of variables were read, never a value.

What this means for the design:

- **"`doctor` checks the secret is present and has the right shape" cannot be done by reading a variable everywhere.** A network secret is invisible to the command. The check that works in all three is a behaviour: make one harmless signed-in request (Supabase: list organisations; Vercel: who am I) and see whether it is accepted. To make that work with an invisible secret, the tool must still be given a dummy value so that it sends the header the proxy replaces. This needs a trial.
- **In Codex cloud a token must be an environment variable**, visible to the agent, or it is gone before `plumbwell` runs. Say so plainly in the finding the agent gives the person; it is still better than chat.
- The three names Plumbwell should publish are the vendors' own: `SUPABASE_ACCESS_TOKEN`, `VERCEL_TOKEN`, and (only where the agent has no GitHub connection of its own) `GH_TOKEN`. Each tool reads its variable with no extra flag (Tool text and Documentation).
- Decision record 0011's wording ("keep this where your environment keeps secrets") holds. The agent has to do the explaining, and in this agent it has a tool for exactly that.

### 3. Network hosts, and the list `doctor` checks

Default rules, from documentation:

| Agent | Default while the agent works | npm and GitHub | Supabase and Vercel | How the person allows a host |
|---|---|---|---|---|
| Claude Code on the web | "Limited": a default list of package registries, GitHub and cloud tool hosts | On the list (`registry.npmjs.org`, `github.com`, `api.github.com`, `codeload.github.com`, `raw.githubusercontent.com`, `nodejs.org` and more) | **Not on the list** (no entry contains "vercel" or "supabase") | Environment settings, "Network access": add under "Allowed domains" (`*.` matches subdomains), or choose "Full". A host named on a network secret is allowed without listing it. The agent can propose the change for the person to approve |
| Codex cloud | **Off.** Network access exists only during the set-up script unless turned on | On the "Common dependencies" preset (`npmjs.org`, `npmjs.com`, `github.com`, `githubusercontent.com`, `nodejs.org`) | **Not on the preset** | Environment settings: turn access on, pick a preset, add domains. The page also recommends allowing only `GET`, `HEAD` and `OPTIONS`; that setting would block every deploy and every set-up call, which all send data |
| Cursor cloud agents | "The agent has internet access by default"; modes are allow all, default plus a list, list only | Default list not found in the pages read | Not found | User, environment or team settings |

Tried here (this environment is set to allow everything, so these show what works, not what a default environment blocks):

| Request (plain, no sign-in) | Result |
|---|---|
| `registry.npmjs.org` (a package's metadata) | 200 |
| `api.supabase.com/v1/projects` | 401 from Supabase: reachable |
| `api.vercel.com/v2/user` | 403 from Vercel, "missing an authentication token": reachable |
| `mcp.supabase.com/mcp`, `mcp.vercel.com` | 401 from each: reachable |
| `supabase.com`, `vercel.com`, `nodejs.org`, `ui.shadcn.com`, `fonts.googleapis.com`, `fonts.gstatic.com` | Reachable |
| `github.com`, git read of a public repository that is not attached | 200 |
| `github.com` web pages (including the device sign-in page), `codeload.github.com` archives and `api.github.com` for a repository that is not attached | **403 from the agent's GitHub proxy**: "GitHub access to this repository is not enabled for this session" |
| A name under `supabase.co` that does not exist | The proxy answers 502; a blocked host is documented to answer 403. `doctor` must tell these apart from a missing project |
| A Supabase database pooler host, ports 5432 and 6543, plain connection | **Refused**, both ports. The same host answered over HTTPS |

Other things seen: every outbound request goes through an HTTPS proxy that re-signs it, and the tools trust its certificate through the standard variables (`NODE_EXTRA_CA_CERTS`, `SSL_CERT_FILE` and the like are set). Node's built-in `fetch` does not use a proxy unless told to; a Plumbwell command that makes its own requests must honour `HTTPS_PROXY` or it will fail where `curl` succeeds. Not tested with a Plumbwell command, because none exists yet.

**The list for `doctor`**, by what needs it. Marked "seen" where the tool's own text names the host; the rest are from documentation. The list is a first draft until the trials run the real commands with logging on.

| Step | Hosts | Needed |
|---|---|---|
| Scaffold and install | `registry.npmjs.org` | Always |
| Skills and components fetched at scaffold | `github.com` (git read), `raw.githubusercontent.com`, `ui.shadcn.com` | Where the scaffold fetches them and does not carry them |
| Build | `fonts.googleapis.com`, `fonts.gstatic.com` | Only if the template uses hosted fonts. Better that it does not |
| GitHub | `github.com`, `api.github.com` | Through the agent's own GitHub road where it has one |
| Supabase set-up | `api.supabase.com` (seen), `supabase.com` (seen; the sign-in link), `*.supabase.co` (each project's own address) | Always |
| Supabase migrations and database tests | `*.pooler.supabase.com` and `db.<project>.supabase.co` on ports 5432 and 6543 | **Not HTTPS.** A host list cannot allow them where only web requests leave the machine. See question 3's result above and "Proposed edits" |
| Vercel set-up and deploy | `api.vercel.com` (seen), `vercel.com` (seen; sign-in and claim pages), `*.vercel.app` (the deployed app) | Always |
| Service connections | `mcp.supabase.com`, `mcp.vercel.com` | Where the agent reaches them from its machine; in Claude Code on the web they go through the vendor's servers and need no entry |
| Never required | `telemetry.vercel.com`, `telemetry.nextjs.org`, the analytics hosts named inside the Supabase tool | `doctor` must not report these as blocked. Plumbwell turns the tools' telemetry off where it can |

How sure: the default lists are sure (documentation, read today). The `doctor` list is a draft. The refused database ports are one attempt against one host and should be repeated with a real project.

### 4. The account-less temporary deploy

**Not tried, by instruction.** What is known:

- Documentation (`vercel.com/docs/cli/deploy`, "Temporary", last updated 14 November 2026; `vercel.com/docs/deployments/deploy-without-logging-in`): `vercel deploy --temporary` needs no account and no token. The tool **builds the project on the machine first** and uploads the result, always to production. It prints the live address, a claim address and how long is left; the expiry is "set server-side" and no figure is published. It can be run again to redeploy until it expires. It is "not available in CI environments or in a directory already linked to a Vercel project". If the tool is signed in, it warns and makes a normal deployment; in non-interactive mode it fails instead.
- Tool text (68.6.0): the tool decides "CI" from the usual variables, and when it thinks it is in CI it leaves the claim address out. Its line is "This deployment expires in … Claim it to keep it live (don't share this link)". Non-interactive mode, which agents get by default, prints a JSON document on standard output.
- Tried here: this session sets none of the variables that mean CI (`CI`, `CONTINUOUS_INTEGRATION`, `BUILD_NUMBER`, `RUN_ID` are all absent), and `api.vercel.com` and `vercel.com` are reachable. So nothing seen here rules it out. The tool installs in seconds.

Risks to settle in the trial: an agent whose container sets a CI variable (the vendor tools' detection lists include a name that suggests one agent may) loses the deploy or the claim link; under default network rules `api.vercel.com` is blocked in two agents, so the "reward before any account" needs a settings step first; the build runs on the agent's machine, so its time is the Next.js build time there plus the upload; the claim link is a credential and in a cloud agent it lands in a transcript that can be shared.

How sure: that it is allowed in principle, fairly sure. That it works and how long it takes: unknown until run.

### 5. Push a branch, open a pull request, merge it

| Agent | Push | Open a pull request | Merge | What the person grants first |
|---|---|---|---|---|
| Claude Code on the web | Yes, to any branch of an attached repository. The proxy rejects branch deletions and anything that is not a branch (tags). Limits on a branch are GitHub's own protection rules | Yes: the person clicks "Create PR" on the session's changes, or the agent calls GitHub's REST interface. `gh pr` and `gh issue` are refused (they use GraphQL, which the proxy blocks) | Not stated in the pages read. The REST merge call is not on the documented list of refusals | Connects GitHub once. A private repository also needs the vendor's GitHub App installed on it. The repository must exist already and be chosen when the session starts |
| Codex cloud | Not stated in the pages read | The person can "commit or open a pull request when you're ready" after review; who presses what is not described | Not stated | A connected GitHub account and the repositories chosen on the environment |
| Cursor cloud agents | Yes: works "on a separate branch, then push[es]" | Yes: "merge-ready PRs" | Not stated | The vendor's GitHub App with read and write access to the repository |

Marks: Documentation for all three (`code.claude.com/docs/en/cloud-environments`, "GitHub proxy"; `code.claude.com/docs/en/web-quickstart`; the Codex cloud page; the Cursor cloud agent pages). Tried here, read-only and by exit code: reading the remote with git succeeds; `gh api` succeeds; `gh pr list` fails with the documented 403; `gh auth status` fails. No push and no pull request was made.

What this means: "ship it" and the set-up change must go through whatever the agent has (decision record 0011), and where Plumbwell itself must call GitHub it uses REST, never a `gh` subcommand that depends on GraphQL. `doctor` cannot use `gh auth status` as its GitHub check; it should try the thing it needs (read the remote; ask the REST interface for the repository).

A new repository cannot be created from inside the session in the one agent whose rules were read in full. Claude Code on the web offers a "No repository" start, and Codex says a task can start without one, but then there is nowhere to push. The one step to give the person is: create an empty repository on GitHub, then start a new session with it selected.

### 6. Showing the running app to the person

**None of the three documents a link from the person's browser to a port on the agent's machine.**

- Claude Code on the web (Documentation): the person gets "no shell into the session VM"; the pages read describe a diff view and pull requests, and no preview or forwarded port. A browser for testing is installed on the machine, for the agent's own use. Tried here: a browser binary is present; no listening port is exposed anywhere visible.
- Codex cloud (Documentation): the cloud pages read mention none.
- Cursor cloud agents (Documentation): the agent has a desktop and a browser; it returns screenshots and videos, and the person can "take control of the agent's desktop" to try the software. That is a remote desktop, not an address.

So in a cloud agent "start the app and say you want the person to see it" (decision record 0011) may produce a screenshot at best. The address that always works is a deployed one: the temporary deployment before set-up, the preview and staging addresses after. A command needs to do nothing special for the agent's own browser: bind to `localhost` and print the address.

How sure: moderately. Absence from documentation is weak evidence, and this is exactly the kind of feature that appears between one month and the next. Ask in each trial session.

### 7. Local agents on macOS, Windows and Linux

**Nothing tried: this needs the owner's machines.** From documentation and tool text only:

- GitHub: device flow by default; the code is typed into a browser anywhere, so it completes even when the tool cannot open one. An agent's shell has no terminal on standard input, so the interactive questions `gh auth login` asks first (which host, which protocol) need flags (`--web`, `--git-protocol`, `--hostname`).
- Supabase: with no terminal on standard input the browser flow refuses, on every system, exactly as in a cloud agent. A local agent that runs commands without a real terminal therefore also needs the token, or the person runs `supabase login` in their own terminal. That makes the hidden terminal prompt of decision record 0010 more than a fallback for this one tool.
- Vercel: device flow; no callback port, so nothing depends on a local web server or a firewall.

No callback port is involved in any of the three sign-ins as read. Browser opening, Windows shells and whether each agent gives its commands a terminal remain to be tried.

### 8. What `create-plumbwell --assess` can read

Tried here, names only. Signals that name no agent:

| Signal | Here | Tells |
|---|---|---|
| Standard input and output are not a terminal, and there is no controlling terminal to open | True | A command run by an agent or a script. True in local agents too, so it means "do not prompt", not "cloud" |
| No `DISPLAY` or `WAYLAND_DISPLAY`, and no command that opens a browser (`xdg-open`, `open`) | True | A browser cannot be opened here: use links |
| `HTTPS_PROXY` set, with extra certificate variables (`NODE_EXTRA_CA_CERTS`, `SSL_CERT_FILE`) | True | Outbound traffic is filtered: run the host checks |
| Linux, running as the root user, home folder under `/root` | True | A container, not a person's machine. Weak alone |
| `CI` and its relatives | Absent | Good: the tools will not treat this as continuous integration |
| `AI_AGENT` | Set | A cross-vendor convention: both the Supabase and the Vercel tool read it |
| `GH_TOKEN` and `GITHUB_TOKEN` set while `gh auth status` fails | True | GitHub access is supplied from outside the machine |

Signals that do name an agent (for the research only; none may appear in shipped text):

- Set in this session: `CLAUDECODE`, `CLAUDE_CODE_REMOTE`, `CLAUDE_CODE_REMOTE_SESSION_ID`, `CLAUDE_CODE_ENTRYPOINT`, `IS_SANDBOX`. The documentation names `CLAUDE_CODE_REMOTE` as the variable that is set in a cloud session and never on a person's machine.
- Read by the Supabase and Vercel tools to detect an agent (Tool text, both tools): `AI_AGENT`, `CLAUDECODE`, `CLAUDE_CODE`, `CURSOR_AGENT`, `CURSOR_TRACE_ID`, `CURSOR_EXTENSION_HOST_ROLE`, `CODEX_SANDBOX`, `CODEX_THREAD_ID`, `CODEX_CI`, `GEMINI_CLI`, `OPENCODE`, `ANTIGRAVITY_AGENT`, `AUGMENT_AGENT`, `REPL_ID`, `DEVIN`. Which of these a cloud session of the other two agents sets, and whether any tells cloud from local, is unknown.

Recommendation: **report capabilities, not a place.** The assessment answers four questions, each from a generic test: can the person type into this command (is there a terminal), can a browser be opened here, is outbound traffic filtered, will this machine still exist next session. "Cloud" is the name for "no, no, yes, no", and the agent's path follows from the four answers whichever agent it is. The fourth has no generic test; for it the assessment may consult a small table of agent variable names kept as data in one file (not in any message or guide), and must offer `--cloud` and `--local` so the agent, which knows where it is, can simply say. That keeps decision record 0011: no shipped text names an agent, and an agent Plumbwell has never heard of still gets the right answer from the first three tests.

Cost: a table of names that goes stale. What it rules out: a single "cloud: true" computed from one vendor's variable.

How sure: the generic tests are sure for this environment. The other two agents are unobserved.

## Other things seen in this environment

- Present: `gh`, `git`, `node`, `npm`, `npx`, `pnpm`, `docker`. **Absent: `supabase` and `vercel`.** Both come from npm; installing the two together took 11 seconds. The Supabase tool ships its program as npm packages for each system, so it needs no download from GitHub (which the proxy here would refuse).
- A session's machine pauses after a few minutes idle and can later be reclaimed; a rebuilt machine has the repository and nothing else (Documentation). A set-up script on the environment runs when a machine is built and is cached for about seven days; a session-start hook in the repository runs each time. Tools installed mid-session are gone next time. This is where "pulled again at the start of each session" (spec 9.2) has to live.
- The person approves the agent's commands by permission mode; there is no mode with a prompt for every command in a cloud session.

## Trials that wait on the owner

The owner does every sign-in and creates every account. The agent creates none.

**What the owner needs to provide**

1. A session in each of the three cloud agents (Claude Code on the web, Codex cloud, Cursor cloud agents), each opened on the same empty throwaway GitHub repository, with the agent's GitHub connection granted to that repository.
2. A throwaway GitHub account that owns that repository, a throwaway Supabase account with both free projects unused, and a throwaway Vercel account.
3. In each agent, permission to change the environment's network rules during the session, starting from the agent's defaults so that the blocked hosts are seen first.
4. A Supabase personal access token and a Vercel token for the throwaway accounts, placed by the owner in each agent's own settings under the names `SUPABASE_ACCESS_TOKEN` and `VERCEL_TOKEN`, in the form each agent offers (in Claude Code on the web, once as a variable and once as a network secret). Never sent in chat.
5. For question 7: a local agent session on macOS, on Windows (PowerShell) and on Linux.
6. Ten minutes of the owner's attention per agent for the steps only a person can do: opening sign-in links, typing codes, pressing the agent's own pull request button.

**What will be run in each cloud session**, in this order, stopping at the first thing that needs the owner:

| # | Trial | Answers |
|---|---|---|
| 1 | Record tools and versions, whether there is a terminal, and the names (never values) of environment variables | 8 |
| 2 | Under default network rules: one plain request to each host on the draft list; record which are refused and exactly what the refusal looks like. Then the owner allows them; repeat | 3 |
| 3 | `npx create-next-app` into a scratch folder with request logging, to see every host scaffolding and a build touch | 3 |
| 4 | `vercel deploy --temporary` of that app, timed from command to live address. Record whether a claim address is printed. The owner opens the live address; the claim link is not kept. The deployment is left to expire | 4 |
| 5 | `vercel login` with no terminal: does it print a usable address, does the wait finish after the owner approves, how long does the code live | 1 |
| 6 | `supabase login --no-browser`, to confirm the refusal; then the same commands with the token from the agent's settings (list organisations) | 1, 2 |
| 7 | With each form of stored secret: can a command see that it is there, and does a signed-in request succeed (`supabase orgs list`, `vercel whoami`) | 2 |
| 8 | Start a new session in the same environment: are the secrets still there, are the tools, is anything of the sign-in from trial 5 | 2 |
| 9 | One Supabase project, created by the owner or by the tool with the owner's yes: `supabase db push` of a one-table migration. If the database ports are refused, the same migration through the management interface over HTTPS | 3 |
| 10 | Push a branch, open a pull request, merge it, by the agent's own road and by REST. Record what the owner had to grant | 5 |
| 11 | `npm run dev` in the scratch app: ask the agent to show it to the owner. Record what the owner actually sees | 6 |
| 12 | Add the Supabase and Vercel MCP servers the agent's way; record where the sign-in happens and whether the configuration can live in the repository | 1 |

On the three local machines: trials 1, 5, 6 and the GitHub device flow, each with the command started by the agent, recording whether a browser opens and whether the flow completes.

Afterwards the owner deletes the throwaway projects and tokens. Nothing from a trial is committed.

## Sources

All read on 4 December 2026.

| Topic | Source |
|---|---|
| Claude Code on the web: environments, variables, network secrets, network levels and the default list, GitHub proxy, installed tools, limits | <https://code.claude.com/docs/en/cloud-environments> |
| Claude Code on the web: GitHub connection, pull requests, expiry, limitations | <https://code.claude.com/docs/en/claude-code-on-the-web> · <https://code.claude.com/docs/en/web-quickstart> |
| Codex cloud: environments, variables and secrets, cache | `developers.openai.com/codex/cloud/environments`, which now redirects to <https://learn.chatgpt.com/docs/environments/cloud-environment> |
| Codex cloud: network access and the preset list | `developers.openai.com/codex/cloud/internet-access`, which now redirects to <https://learn.chatgpt.com/docs/cloud/internet-access> |
| Cursor cloud agents: GitHub, secrets, environments, desktop | `cursor.com/docs/cloud-agent`, which now redirects to <https://docs.grok.com/build/agents-window/cloud-agent> and its `security-network` page. The pages mix two product names; the specification's name for this agent (9.1) needs checking |
| Vercel sign-in, deploy, temporary deployments | <https://vercel.com/docs/cli/login> · <https://vercel.com/docs/cli/deploy> · <https://vercel.com/docs/deployments/deploy-without-logging-in> · `vercel --help`, 68.6.0 |
| Vercel MCP | <https://vercel.com/docs/agent-resources/vercel-mcp> |
| Supabase sign-in | <https://supabase.com/docs/reference/cli/supabase-login> · `supabase login --help`, 3.5.0 |
| Supabase MCP | <https://supabase.com/docs/guides/getting-started/mcp> |
| GitHub device flow | <https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps> · `gh auth login --help`, 2.89.0 |
| GitHub MCP | <https://github.com/github/github-mcp-server> |

Not found in the pages read, and still open: how Codex cloud pushes and opens pull requests and whether its container holds git credentials; Cursor's default network list; whether any of the three can merge; MCP in Codex cloud tasks.

## Proposed edits

Nothing below has been made. Each is for the owner to accept, and most should wait for the trials; the first three are safe to make now.

**Product specification** (`docs/spec/01-product-specification.md`)

1. **8.1 step 2 and 9.2, "Signing in to a service".** Supabase: in a cloud agent, and wherever the command has no terminal, sign-in is a personal access token in the agent's settings; `--no-browser` is for a person at a terminal only. GitHub and Vercel keep "a link the person opens on their own device".
2. **4.1 and 5.5.** In a cloud agent the GitHub repository comes before the scaffold: the agent cannot create one, and work outside a repository is lost with the machine. Either reorder the journey for cloud agents (repository, scaffold, temporary deploy) or say that steps 3 to 5 happen in the repository the session was opened on. The 5.5 row "a cloud agent with none" already points this way; make it the main road.
3. **9.2, "Seeing the running app".** The deployed address is the answer in a cloud agent; the agent's own preview is the exception where one exists.
4. **9.2, "Network", and 5.4.** Say that two of the three agents block Supabase and Vercel by default, so the first `doctor` finding for most people is a blocked host. Add the host list from question 3 once the trials confirm it.
5. **8.1 step 7.** Add a form of "Migrate" that needs only HTTPS, if trial 9 confirms the database ports are closed. This also bears on spike 10 (`supabase test db --remote`).
6. **9.2, "A secret", and 5.4.** `doctor` checks a token by making one signed-in request, not by reading a variable: one agent's safest store cannot be read, and another's "secrets" are gone before the agent runs.
7. **9.2, temporary deploy.** Add: the project is built on the agent's machine; an agent that sets a CI variable loses it; under default network rules it needs a host allowed first.
8. **8.5.** Vercel's MCP server has no token road; Supabase's has one. Record both.
9. **9.1.** Check the name and documentation address of the third agent.
10. **15.** Add the rows of "Sources" above.

**`docs/build/open-questions.md`**, new rows, each with the default used meanwhile

| Question | Why it matters | Default if unanswered |
|---|---|---|
| In a cloud agent, does the repository come before the scaffold? | Decides the order of journey 4.1 and what the pasted start line says | Yes: the assessment asks for a repository first, and the scaffold and temporary deploy happen inside it |
| May a Supabase or Vercel token sit in an agent's plain environment variable where that agent has no better place? | In one agent it is the only store the agent can use; anyone sharing the environment can read it | Yes, with the agent saying so plainly, a token of the narrowest kind the vendor offers, and a reminder to remove it after set-up |
| Is the "reward" kept as step 5 where the default network rules block it? | Otherwise the first thing a person does is change a settings screen | Kept, but never a gate: if the host is blocked, say so in one sentence, give the one step, and go on |
| How does `--assess` learn that a machine will not last? | No generic test exists | A small data table of agent variable names, plus `--cloud` and `--local` flags the agent can pass |

**Other changes** (their proposals wait on this spike; none has a design yet)

- `add-assessment`: report the four capabilities of question 8 and derive "cloud" from them; "what is signed in" is tested by trying, not by `gh auth status`.
- `add-temporary-deploy`: add the CI-variable case and the on-machine build to the cases it already lists; never store or repeat the claim link.
- `add-secret-capture`: the presence check is a signed-in request; name the three variables; cover the store that cannot be read.
- `add-setup-flow` and `add-setup-supabase`: Supabase sign-in in a cloud agent is the token, not "a token where there is no other way"; migrations need an HTTPS road if trial 9 says so.
- `add-setup-github`: in a cloud agent the repository is made by the person before the session; pull requests go through the agent's own road or REST.
- `add-setup-vercel`: sign-in by link stands, pending trial 5.
- `add-doctor`: the host list of question 3, with the telemetry hosts excluded and a blocked host told apart from a missing one.
- `docs/build/roadmap.json`: no dependency changes yet. If the journey is reordered, `add-setup-github` moves ahead of `add-temporary-deploy` for cloud agents.
