# Research: a standing sandbox of real accounts

Date: 4 December 2026. Status: research for the owner; nothing here is decided or built. Change: `openspec/changes/research-test-cloud-sandbox`.

**Every fact below is from documentation, not tried.** No account was available, so nothing was signed in to, created, deleted or timed, and no key was used. Each fact names the page it was read on, on 4 December 2026. Anything that is an estimate says so. The trials that would turn these into measured facts are listed under "Trials that wait on the owner".

Short names for sources: **S** = `https://supabase.com/docs`, **V** = `https://vercel.com/docs`, **G** = `https://docs.github.com/en`.

## Conclusion and recommendation

Build the sandbox as **three accounts that own nothing real, a small standing set, and everything else made new for each run**.

1. **Separate accounts are the lock.** One GitHub machine account, one Vercel team signed up with it, and one Supabase organisation used for nothing else. Each key is limited to that account, team or organisation, so the worst a faulty tear-down can do is delete sandbox resources. A name mark and a check in code come second, as a guard against mistakes inside the sandbox.
2. **Make new what is quick, reuse what is slow.** A GitHub repository and a Vercel project are made new for every run and deleted after it: neither has a tight limit on its free plan. The two Supabase projects are the slow and scarce part: a standing pair is kept and emptied between runs, and a new pair is made only on the full scheduled run.
3. **One standing set, held at the state "databases migrated"**: one repository, one Supabase pair, one Vercel project. From it any single step of set-up can be tried alone by bringing the set forward or back to the state that step expects.
4. **The tear-down code lives in `scripts/sandbox/`**, outside every package and every shipped directory, with a check that fails if anything shipped imports it or names a delete call.
5. **Start on the free plans, by hand.** Buy one thing when the scheduled run starts: Supabase's paid plan for the sandbox organisation, about 35 US dollars a month (estimate). It removes the two-project ceiling and the pausing, which are the two limits that otherwise shape everything.

What it rules out: trying two set-ups at once on the free plans, and trying anything a person must do in a browser.

### The limits that shape the design

| Limit | Effect on the sandbox | Checked |
|---|---|---|
| Supabase free plan: two active projects, counted across every organisation where the account is Owner or Administrator. Paused projects do not count | One set-up uses both. A standing pair and a newly made pair cannot exist together on the free plan | S`/guides/platform/billing-on-supabase` |
| Supabase pauses a free project after low activity over 7 days | A standing pair must be used at least weekly, or be on a paid plan | S`/guides/platform/free-project-pausing` |
| Vercel's free plan (Hobby) cannot connect a project to a repository owned by a GitHub organisation | Sandbox repositories must belong to a personal GitHub account, not an organisation | V`/limits`, "Connecting a project to a Git repository" |
| Vercel Hobby: one build at a time; 100 deployments a day | One run at a time; about 25 full runs a day at most (estimate: four deployments a run) | V`/limits` |
| GitHub: one free machine account for each person, made by a person | The owner makes it; there can be only one | G`/site-policy/github-terms/github-terms-of-service`, section B.3 |
| No service documents how long creating or deleting a project takes | Every wait in this document is an estimate until timed | See question 2 |

## The questions

### 1. What stands ready

Made once, by the owner, because each needs a person (see question 7):

| Thing | Why this shape |
|---|---|
| A GitHub machine account, used only for the sandbox | GitHub's terms allow one free machine account besides a personal one, and require that a person registers it. It must be a personal account and not an organisation: Vercel's free plan refuses repositories owned by a GitHub organisation, and to connect a personal repository the Vercel user must be its Owner (V`/git/vercel-for-github`, "Personal account repositories") |
| A Vercel account signed up with that GitHub account, on the Hobby plan | Its one team is the sandbox team. A Vercel token can be limited to one team (question 6) |
| The Vercel GitHub App installed on the machine account, with access to **All repositories** | With "Only select repositories" the app cannot see a repository made later, so every new sandbox repository would need a person (V`/git/vercel-for-github`, "Grant the Vercel GitHub App access") |
| A Supabase organisation used only for the sandbox | A scoped Supabase token can be limited to chosen organisations. On the free plan it must sit under an account that owns no other projects, because the two-project limit is counted for the account across all its organisations |
| Three keys (question 6), put in the agent environment's secret settings and in the continuous-integration secrets | |

Made by the sandbox itself, with those keys, and marked as sandbox resources (question 5):

- **The standing set:** one repository holding the scaffolded template, one Supabase pair (development and production) with the starter migration applied, one Vercel project connected to that repository with its settings written.
- **For each run:** a new repository and a new Vercel project, deleted at the end of the run; on the full run, a new Supabase pair as well.

Nothing else stands. There is no fourth account, no domain, no paid add-on.

### 2. Limits and waits

**Supabase, free plan**

| Fact | Checked |
|---|---|
| Two free projects; the limit applies across all organisations where the account is Owner or Administrator; paused projects do not count | S`/guides/platform/billing-on-supabase` |
| A free project is paused after low activity over a 7-day period; a warning email comes first. It can be restored for up to 1 year after pausing. Restoring is a click in the dashboard. Paid projects are not paused | S`/guides/platform/free-project-pausing` |
| Only Owners and Administrators may create or delete a project | S`/guides/platform/access-control` |
| Management API: 120 requests a minute, counted for each user, each project or organisation, and each endpoint. Creating a project has no separate limit; it is counted for the organisation. Applying migrations: 120 in 3 minutes | S`/reference/api/introduction` |
| How long creation takes is not documented. The documented way to wait is to poll the project's health until each service reports `ACTIVE_HEALTHY`; the "project created" event may arrive before the project is healthy | S`/reference/api/v1-create-a-project`, S`/guides/platform/webhooks/events`, S`/guides/integrations/supabase-for-platforms` |
| How long deletion takes, and whether a deleted project frees its place at once, is not documented | Not found |
| The built-in mail service sends two messages an hour, and only to members of the organisation | `docs/research/supabase.md`, row 25 (read the same day) |
| A direct database connection is IPv6 unless a paid add-on is bought; the shared pooler is IPv4 on every plan, on ports 5432 and 6543 | S`/guides/database/connecting-to-postgres` |

Supabase's status page records past incidents of slow and failing project creation, so a run must treat a slow or failed creation as "try again later", not as a failure of Plumbwell (`https://status.supabase.com`, read in search results only).

**Vercel, Hobby plan**

| Fact | Checked |
|---|---|
| 200 projects; 25 Vercel projects connected to one repository | V`/limits`, "General limits" |
| 100 deployments a day, 100 an hour, 60 in five minutes; one build at a time; 45 minutes at most for a build; 60 environment-variable deletions and 120 creations a minute | V`/limits`, "Rate limits" |
| No limit on creating or deleting projects appears in the rate-limit table | V`/limits` (absence, not a statement) |
| Runtime logs are kept for 1 hour | V`/limits` |
| Going over the included monthly usage can pause the team, in most cases for 30 days, and a paused team does not resume by itself | V`/plans/hobby`, V`/limits/fair-use-guidelines` |
| How long creating or deleting a project takes is not documented | Not found |
| Whether Hobby may be used to test a product meant for sale was **not confirmed**: the fair-use page's examples did not load. The owner should read Vercel's terms before choosing (see "What the owner needs to set up") | V`/limits/fair-use-guidelines` |

**GitHub, free plan**

| Fact | Checked |
|---|---|
| 5,000 API requests an hour for a signed-in user | G`/rest/using-the-rest-api/rate-limits-for-the-rest-api` |
| Secondary limits: 80 content-creating requests a minute and 500 an hour; 100 at once; "some endpoints have lower content creation limits", not named | Same page |
| No limit on creating repositories is documented | Same page (absence) |
| A deleted repository can sometimes be restored within 90 days. Deleting a private repository deletes its forks | G`/repositories/creating-and-managing-repositories/deleting-a-repository` |
| Private repositories get a monthly allowance of 12 US dollars of hosted-runner time; public repositories are free | G`/billing/concepts/product-billing/github-actions` |

**What a second run in the same hour meets.** From documentation, nothing: no limit above is reached by two runs. The real risk is a first run that did not clean up. Two leftover Supabase projects make the next creation fail on the free plan, and a build still running holds Vercel's one build slot. So every run starts by sweeping (question 5), and only one run goes at a time.

### 3. Reuse or make new

| | Emptied and reused | Made new each run |
|---|---|---|
| Speed | Faster by the Supabase wait, the slowest step | Slower |
| Truth | Drifts: a project keeps the defaults of the day it was made. `docs/research/supabase.md` (item 7 of "What complicates") notes that default grants differ by a project's age | What a new person gets today |
| Proves "create" works | No | Yes |
| Proves "resume" and "already done" work | Yes | No |
| Meets the two-project limit | No, if it is the only pair | Yes, on the free plan |
| Leaves litter when a run dies | Little | Needs a sweep |

What can be emptied in place:

- **Supabase database.** `supabase db reset --remote` drops everything the user created and applies the migrations again; it asks first, and `--yes` answers. Custom roles are not removed. `--linked` is deprecated in favour of `--remote` (S`/reference/cli/supabase-db-reset`). The page does not say what happens to sign-in users or stored files: to be tried.
- **Supabase settings.** The sign-in addresses and other sign-in settings can be written back through the Management API (permission "Auth config", S`/guides/platform/personal-access-tokens`).
- **Vercel project.** Settings and environment variables can be removed and written again, and the repository disconnected (V`/limits` lists the calls; V`/git/vercel-for-github`).
- **GitHub repository.** The main branch can be put back to a known commit and other branches deleted (permission "Contents", G`/rest/authentication/permissions-required-for-fine-grained-personal-access-tokens`).

What cannot be emptied and must be made new:

- A Supabase project's identifier, region, age and the defaults it was created with; its usage counters.
- A Vercel project's identifier and its deployment history as counted against the daily limit; the defaults it was created with.
- A repository's closed pull requests and its history of runs. These do no harm, but a repository reused for months stops looking like a new one.
- The state "this account has never done this": the first sign-in, the first installation of the GitHub App, the first project in an organisation. Only a new account has it (question 7).

**Recommendation.** Repository and Vercel project: new each run. Both are a single call, with no tight limit. Supabase pair: reuse the standing pair for step trials and for the runs an agent starts while building; make a new pair on the full scheduled run, so that "create" is tried against today's defaults at least once a day or week. On the free plan the standing pair fills both places, so the full run must first pause the standing pair (paused projects do not count) and restore it afterwards, or the sandbox organisation must be on the paid plan. The paid plan is the simpler answer; pausing and restoring by key is documented as possible (permission "Project settings") but its duration is not.

### 4. Trying one step

The services offer no snapshot of an account, so a saved state cannot be a stored copy. A saved state is a **named point in the set-up flow, plus a routine that brings the standing set to it** by looking at what exists and changing only what differs (decision record 0004: derive state, do not store it). The routine calls the services directly from the sandbox's own code. It does not call Plumbwell's set-up, because a fault in set-up would then hide inside its own fixture.

| State | What exists | The step it lets an agent try alone (spec 8.1) |
|---|---|---|
| 0. Nothing | Accounts and keys only | GitHub (1); the whole flow |
| 1. Repository | The scaffolded template pushed to a repository | Supabase sign-in check, choosing the organisation, creating two projects (2 to 5) |
| 2. Databases empty | State 1, and two healthy projects with no migrations | Fetching keys, migrating (6, 7) |
| 3. Databases migrated | State 2, with the starter migration on both | **Vercel: create, connect, write settings (8, 9)** |
| 4. Vercel connected | State 3, and a Vercel project connected to the repository with both sets of settings | Staging and production, deploying, sign-in addresses (10, 11) |
| 5. Live | State 4, deployed, sign-in addresses set | "Ship it", "undo", `doctor`, connecting the agent (12) |

**The Vercel step alone**, the proposal's example: bring the standing set to state 3 (a database reset if a previous trial left tables behind; nothing if not). Make a scratch copy of the app, pointed at the standing repository and carrying the standing pair's settings. Run only the Vercel step. It creates a new, marked Vercel project. Check the result, then delete that Vercel project. GitHub and Supabase are untouched, so the next trial starts in seconds. The limit of 25 Vercel projects for one repository is why the delete matters.

Also needed, as variations made on demand rather than kept: one project of the pair missing (a set-up that stopped half way), the two sets of settings crossed (for `doctor`), and a paused project (free plan only; pausing by key needs "Project settings").

The standing set rests at state 3: it is the state the dearest steps start from, and going back to 1 or 2 costs one database reset.

### 5. Keeping the tear-down away from people

Three layers, strongest first.

**The accounts.** The keys can see only the sandbox accounts (question 6). Nothing the owner or any person cares about is within their reach. This is the layer that makes the rule "nothing Plumbwell ships deletes a cloud project without a yes" safe even if the two below fail.

**Where the code lives.** In `scripts/sandbox/`. The `scripts` directory is already the home of code that belongs to no package, and it is outside everything that ships: the workspace lists only `packages/*`, the one package publishes only its `dist` folder, and `skills`, `library`, `plugins` and `templates` are copied as files. Held there by checks, not by habit:

- A rule in `pnpm check` fails if any file under `packages`, `skills`, `library`, `plugins` or `templates` imports from `scripts/sandbox`, or contains the delete calls themselves (the Supabase and Vercel project-delete commands and endpoints, and GitHub's repository delete). The second half also holds the specification's own line that `plumbwell` has no command that deletes cloud resources (spec 11.2).
- `scripts/sandbox` is not a workspace package and has no entry in any `package.json` that a person's install could run.
- Its guide says, as its first rule, that nothing outside it may call it.

**The mark, and the one function that deletes.**

- Every resource the sandbox makes has a name that starts with a fixed mark, for example `pw-sbx-`, followed by the run's identifier and the date. The same mark is used on all three services.
- All deleting, emptying and pausing goes through one function. Before it acts it reads the resource back from the service and refuses unless the name starts with the mark **and** the owner is the expected sandbox account, team or organisation. The expected names come from the environment, not from the repository. It never deletes "everything in the account": it lists, filters by the mark, and deletes one at a time.
- Before any run, the code asks each service whose key it holds and stops if the answer is not the sandbox account. A key for a real account put in the wrong place then does nothing. (Supabase's `whoami` is reported not to work with a scoped token; listing organisations is the check there. To be tried.)
- The decision "may this be deleted" is pure logic and gets a unit test, which today's testing rule allows.
- A sweep at the start of every run removes marked resources older than a few hours, so a run that died does not block the next.

The command-line tools ask before deleting and need an explicit answer in a script: `supabase projects delete` needs `--yes` (S`/reference/cli/supabase-db-reset`, general note), and `vercel project delete` needs `--confirm-name` with the project's name and `--scope` with the team (V`/cli/project`). The sandbox may give those answers; nothing shipped may.

### 6. Keys

| Key | Smallest reach offered | What the sandbox needs | Checked |
|---|---|---|---|
| **GitHub:** a fine-grained personal access token of the machine account | One resource owner; chosen repositories or all; one permission at a time; an expiry | Owner: the machine account. All repositories, because new ones are made. Administration (write: create and delete), Contents (write), Metadata (read), Pull requests (write), Workflows (write, if the template carries workflow files) | G`/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens`; G`/rest/authentication/permissions-required-for-fine-grained-personal-access-tokens` |
| **Supabase:** a scoped personal access token | Chosen organisations or projects; read or read-and-write for each permission; never more than the account has | Organisation: the sandbox one. Organizations (read), Organization projects (write: create), Project settings (write: delete, pause, restore), API keys and API key secrets (read), Database (write), Migrations (write), Auth config (write) | S`/guides/platform/personal-access-tokens`; S`/reference/api/introduction` |
| **Vercel:** an access token | The whole account, one team, or one project. No choice of permissions within that. A project token cannot create projects | Scope: the sandbox team, with an expiry | `https://vercel.com/kb/guide/how-do-i-use-a-vercel-api-access-token`; V`/cli/global-options` |

Notes:

- Supabase's browser sign-in (`supabase login`) makes a token with the account's full reach. The sandbox uses a scoped token given through `SUPABASE_ACCESS_TOKEN` instead (S`/guides/platform/personal-access-tokens`). Commands that use the database password, such as a remote push, are not held by the token's permissions.
- The standing pair's two database passwords are also secrets. A new pair's passwords are made at run time and die with the projects.
- Give every key an expiry of 90 days or less, and a date in the owner's calendar to replace it.

**Where they live.** In the secret settings of the agent's own environment (decision record 0011) for runs an agent starts, and in the continuous-integration secrets for the scheduled run, inside an environment that only the scheduled workflow on the main branch may use, so that a pull request cannot read them. Never in the repository, a fixture, a log or a document (`docs/conventions.md`, section 6). The sandbox's code names the settings it needs and says "not configured" when one is missing.

**Hosts that must be reachable**

| Host | For |
|---|---|
| `api.github.com`, `github.com` | Repositories, and pushing over HTTPS |
| `api.supabase.com` | Projects, keys, settings, migrations |
| `<project>.supabase.co` | The running project: its data and sign-in addresses |
| `aws-<n>-<region>.pooler.supabase.com`, ports 5432 and 6543 | Database commands that open a database connection. **Not HTTPS**: an agent environment that allows only web traffic cannot reach it. Whether the Supabase command-line tool can do every step over `api.supabase.com` alone is a trial |
| `api.vercel.com`, `vercel.com` | Projects, settings, deployments |
| `*.vercel.app` | Looking at what was deployed |
| `registry.npmjs.org` | Installing the scratch app's packages |

### 7. What it cannot try

These stay with a person. The walk-through at the end of the phase should cover exactly these.

1. Making an account on GitHub, Supabase or Vercel: the form, the email check, any human check, accepting terms.
2. The first sign-in of each tool in a browser: `supabase login`, the Vercel sign-in, GitHub's. The sandbox uses keys, which is a different road from the one a person takes.
3. Installing the Vercel GitHub App on a GitHub account, and choosing which repositories it may see.
4. Giving the agent access to the person's GitHub in the agent's own settings, and putting a key into the agent's secret settings.
5. The sign-ins of the Supabase and Vercel connections for the agent (spec 8.5), which open a browser on first use.
6. A second sign-in factor, and anything that asks for payment or a plan change.
7. Sign-in by email in the deployed app, more than twice an hour: the built-in mail service's limit. Clicking the link in a real inbox is a person's act.
8. What a person sees who already has projects on the free plan, or whose repository belongs to a GitHub organisation. The second is a wall on Vercel's free plan that no current change mentions (see "Proposed edits").
9. How the tools behave at a real terminal. The Vercel tool turns its prompts off when it detects an agent (V`/cli/global-options`, "Non Interactive"), so a sandbox run does not see what a person at a keyboard sees.
10. Each agent's own screens. The sandbox proves the services answer as expected; it says nothing about what an agent does with a skill. That is `research-test-agent-runs`.

### 8. Cost and time of one full run

**All figures in this section are estimates.** No step was timed and no bill was seen. The prices are from the pricing pages; the durations are judgement.

Money, by month:

| Choice | Cost | From |
|---|---|---|
| Everything on free plans | 0 | |
| Supabase paid plan for the sandbox organisation, standing pair | About 35 US dollars: 25 for the plan, which includes 10 of compute, and 10 for the second small project | `https://supabase.com/pricing` |
| A new pair made on each nightly run, on the paid plan | About 1 US dollar: compute is billed by the hour, at roughly 1.4 cents an hour for a small project | Same page; arithmetic |
| Vercel paid plan, only if the owner decides Hobby does not cover this use | 20 US dollars for one seat | V`/plans/hobby` |
| Hosted-runner time for a nightly run of about 15 minutes | Inside the 12-dollar monthly allowance, shared with the rest of this repository's checks | G`/billing/concepts/product-billing/github-actions` |

Time, for one full run that makes everything new (estimate):

| Step | Estimate |
|---|---|
| Sweep, and check whose keys these are | Under 1 minute |
| Scaffold, new repository, first push | 1 minute |
| Two Supabase projects, created together, until healthy | 2 to 5 minutes |
| Keys, migration on both, types | 1 minute |
| Vercel project, connection, settings | 1 minute |
| Two deployments, one after the other (one build at a time) | 3 to 6 minutes |
| Sign-in addresses, checks of the result | 1 minute |
| "Ship it" and "undo" (two more deployments) | 2 to 4 minutes |
| Tear-down | 1 to 2 minutes |
| **Total** | **About 12 to 20 minutes** |

A step trial on the standing set (question 4) should take 1 to 4 minutes. That is the loop an agent building a provisioning change would use.

**How often.** Not at all until the owner says so: the root guide's "Testing, for now" and spec 12.2 both hold the scheduled provisioning run back. When it starts: one full run each night and one before a release, as spec 12.2 already says, one at a time. A nightly run also keeps free projects from being paused for low activity (estimate: whether one run a day counts as enough activity is not documented). Step trials run only when an agent or the owner asks.

## What the owner needs to set up

Plumbwell never creates an account for anyone, and the sandbox is no exception. These are yours to make. Until they exist nothing can be tried.

1. **A second GitHub account, for automated work only.** GitHub allows each person one such "machine account", free. Make it a personal account, not an organisation.
2. **A Vercel account, signed up with that GitHub account**, on the free plan. Before you do, read Vercel's terms on what the free plan may be used for; if testing Plumbwell is outside it, the paid plan is 20 US dollars a month.
3. **Vercel's GitHub App, installed on the new GitHub account**, with access to all repositories. Vercel offers this the first time a repository is imported.
4. **A Supabase organisation used for nothing else.** On the free plan it must be under an account with no other projects, because the two free projects are counted for the account. On the paid plan it can be a new organisation under your own account.
5. **Three keys, each limited as question 6 describes**, each with an expiry of 90 days or less: a fine-grained token on the GitHub account, a scoped token on Supabase limited to the sandbox organisation, and a Vercel token limited to the sandbox team.
6. **Put the three keys where they belong**: in the secret settings of the agent environment you use for this repository, and in this repository's continuous-integration secrets. Not in a file, and not in a message to an agent.
7. **Allow the hosts in question 6** in that agent environment.
8. **Decide, after the first trials, whether to pay for Supabase's paid plan for the sandbox** (about 35 US dollars a month, estimate).

Or say which existing accounts may be used instead. The design assumes accounts that hold nothing you would miss.

## Trials that wait on the owner

Each turns a "from documentation" into a measured fact. None was run. All are done by hand with the command-line tools, and nothing is left running afterwards.

1. Create and delete one Supabase project, timing: creation until healthy, deletion, and how soon the freed place can be used again.
2. Create two Supabase projects together, and try a third on the free plan, to see the limit's message.
3. Pause and restore a Supabase project by key, timing both. Confirm a paused project frees its place.
4. Reset a remote database and note what survives: sign-in users, stored files, settings, custom roles.
5. Create, connect and delete a Vercel project, timing each, with the GitHub App set to all repositories. Confirm a repository made a minute earlier can be connected without a person.
6. Time a build of the template on the free plan, and two builds queued one behind the other.
7. Create and delete a repository with the fine-grained token, and confirm the listed permissions are enough and nothing wider is needed.
8. Use each key against something outside the sandbox and confirm it is refused.
9. Run every step from an agent environment that allows only web traffic, to learn whether the database commands work without the pooler's ports.
10. Run a full set-up twice within one hour, and note anything the second run meets.
11. Ask each service whose key is held, with the scoped keys, to settle how the "whose key is this" check is written.

## Not verified

- Any duration. No service documents one.
- Whether Vercel's free plan may be used for this, and whether an account may hold more than one free team.
- Whether Supabase permits a person a second account for a sandbox. The recommendation avoids needing one on the paid plan.
- Whether deleting a Supabase project or a GitHub repository frees its name and its place at once.
- Whether the paid Supabase plan has its own ceiling on projects.
- The per-minute price of hosted runners, and so how much of the monthly allowance a nightly run uses.
- Supabase's token prefix and the `whoami` behaviour, read in a search summary of Supabase's announcement and not on a documentation page.

## Proposed edits

None of these was made. They are for the owner, or for the session that finishes this change.

**Product specification** (`docs/spec/01-product-specification.md`)

1. Section 15, new rows, all checked 4 December 2026:
   - Free-plan limits and rate limits on Vercel: <https://vercel.com/docs/limits> · <https://vercel.com/docs/plans/hobby>
   - Vercel tokens and deleting a project from a script: <https://vercel.com/kb/guide/how-do-i-use-a-vercel-api-access-token> · <https://vercel.com/docs/cli/global-options> · <https://vercel.com/docs/cli/project>
   - The Vercel GitHub App and who may connect a repository: <https://vercel.com/docs/git/vercel-for-github>
   - Supabase scoped tokens and their permissions: <https://supabase.com/docs/guides/platform/personal-access-tokens>
   - Supabase Management API limits: <https://supabase.com/docs/reference/api/introduction>
   - Who may create and delete a Supabase project: <https://supabase.com/docs/guides/platform/access-control>
   - Supabase connection hosts and ports: <https://supabase.com/docs/guides/database/connecting-to-postgres>
   - GitHub rate limits, token permissions and machine accounts: <https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api> · <https://docs.github.com/en/rest/authentication/permissions-required-for-fine-grained-personal-access-tokens> · <https://docs.github.com/en/site-policy/github-terms/github-terms-of-service>
2. Section 8.4, "The cost": say that the two free projects are counted for the account across every organisation where the person is Owner or Administrator, and that a paused project does not count.
3. Section 8.1, step 2: note that the browser sign-in makes a token with the account's full reach, and that a scoped token is given through the agent's secret settings.
4. Section 8.1, step 8, and section 10: add the wall "the repository belongs to a GitHub organisation and the Vercel team is on the free plan". Vercel refuses the connection. Set-up should detect it before creating anything on Vercel and say the one thing to do.
5. Section 12.2: name where the provisioning layer runs (this sandbox), and that it runs one at a time.
6. Section 12.4: add the trial "can every database step be done over web traffic alone".

**Open questions** (`docs/build/open-questions.md`), new rows:

| Question | Why it matters | Default if unanswered |
|---|---|---|
| Does the sandbox pay for Supabase's paid plan? | Without it, a standing pair and a newly made pair cannot exist together, and a standing pair is paused after a quiet week | No. Free plans, trials by hand, the standing pair paused while a new pair is tried |
| May Vercel's free plan be used for the sandbox? | Its terms limit what the free plan is for; the paid plan is 20 US dollars a month | Free plan, after the owner has read the terms |
| Which accounts are the sandbox's? | The design's safety rests on accounts that hold nothing real | New ones, made by the owner as listed in `docs/research/testing-cloud-sandbox.md` |
| When does the scheduled provisioning run start? | Spec 12.2 leaves it to the owner | Not yet. Step trials on demand only |

**Other changes**

- `openspec/changes/add-setup-vercel` and `openspec/changes/add-setup-github`: neither mentions that Vercel's free plan cannot connect a repository owned by a GitHub organisation, nor that the Vercel GitHub App must be allowed to see the repository. Both are steps or walls for a person and belong in those changes and in `add-error-catalogue`.
- `openspec/changes/add-test-harness`: its line that sandbox code "lives where no shipped package can reach it" can name `scripts/sandbox/` and the check described in question 5, once the owner accepts this.
- `openspec/changes/research-test-architecture`: nothing in its proposal is contradicted. It should take from here: one run at a time, the six states, and the cost table.
- `docs/build/roadmap.json`: no dependency changes.
- `scripts/AGENTS.md`: gains `scripts/sandbox/` in its layout when the harness is built, not before.
