# Staging, production and undo on Vercel's free plan

Research for the change `spike-vercel-release` (spec 8.4; spec 12.4, spikes 6, 11 and 14).

**Everything here is from documentation, not tried.** No Vercel account was available. It was read on 4 December 2026 from Vercel's documentation (the Markdown form of each page, fetched that day) and from the `--help` output of the Vercel command-line tool 68.6.0, installed in a scratch folder under Node.js 22.23.5 and never signed in. Two facts were read from the code bundled inside that tool; they are marked. Nothing was deployed. "Trials that wait on the owner", near the end, lists what must be run before any of this is relied on.

V = `https://vercel.com/docs`. "Help" = `vercel <command> --help`, tool 68.6.0. The free plan is called Hobby.

## Conclusion

1. **Recommended: main is not Vercel's production branch.** Set the project's production branch to a separate release branch. Every push to main then builds as a *preview* with the development keys, and the main branch's fixed address is staging. "Ship it" moves the release branch to the commit that is on staging; Vercel builds that commit again with the production keys and puts it live. This is the only option on the free plan that keeps staging on the development database, as the owner ruled. Fairly sure of the shape (about four in five); four details need a trial (below).
2. **Vercel's "staged production deployment" does not fit.** Turning off automatic promotion makes main build with the *production* keys and wait. The documentation says plainly that such a build "can access production services and data". Staging would be on the production database.
3. **Custom environments are paid.** Hobby: not available. Pro: one per project.
4. **Undo reaches one step.** On Hobby, instant rollback goes only to the production deployment immediately before the current one. It takes seconds and does not rebuild. Going further back means building an older commit again (minutes, not seconds).
5. **After an undo, Vercel stops putting new production builds live by itself.** The next "ship it" must end with an explicit promote, or it will build and silently not go live. This is the easiest thing to get wrong.
6. **The first deployment of a new project is always a production deployment built with the production settings**, whatever branch it comes from. Set-up must write the production settings and choose the release branch before anything is pushed.
7. **Connecting GitHub needs one click by the person** (installing Vercel's GitHub app on their account, and allowing the repository). After that the connection itself is one command.
8. **A sensitive setting can be added with no prompt** by sending the value on standard input. Plumbwell's own command should start `vercel` directly and write the value to it, so the person's shell never matters.
9. **The checks can run in the build**, by making them part of the build command. How much time they add could not be measured.

## 1. Staging and production: the options

| Option | What the person sees | Cost | What breaks | What undo can reach |
|---|---|---|---|---|
| **A. A release branch** (recommended). Production branch = the release branch; main is a preview branch | Staging at one fixed address of the form `<project>-git-main-<scope>.vercel.app`. A second branch in GitHub. "Ship it" takes as long as a build | Free. One extra build per release | Staging is behind a Vercel sign-in by default (see 1.2). The live build is a second build of the same commit, not the same files. A push to the release branch by mistake goes live. The first deployment is production (see 3) | The previous production deployment, in seconds. Older ones only by building again |
| **B. Promote the staged preview.** Same set-up as A, but "ship it" runs `vercel promote <staging deployment>` instead of moving a branch | As A, with no second branch moving in GitHub | Free. One extra build per release | As A. Also: Git no longer shows what is live; the tool returns before the build ends, so "ship it" must wait with `vercel inspect --wait`; the documentation presents this as the exception, for "temporarily" using another branch | As A |
| **C. A staged production deployment.** Main stays the production branch; automatic promotion is turned off; "ship it" promotes | "Ship it" is instant: no rebuild, the same files | Free | **Staging uses the production keys and the production database.** The build also runs before the production migrations are applied. Rules itself out | The previous production deployment, in seconds |
| **D. A custom environment** called staging, with its own settings and address | The cleanest: a named staging environment | Pro plan (20 US dollars a seat a month, per the plan page); one environment included per project | Not available on Hobby | On Pro, any earlier production deployment still kept |
| **E. Two Vercel projects** on one repository: one for staging with development keys, one for production with promotion turned off | A public staging address with no sign-in; instant "ship it" | Free (Hobby allows 200 projects) but two builds for every push, and Hobby builds one at a time | Twice the set-up and twice the settings to keep apart. The production build is made at merge time, before the production migrations exist, so a page built from data can fail or be stale | The previous production deployment, in seconds |

Where checked: V/deployments/environments ("Setting up a staging environment", "Custom Environments", "First deployment"); V/deployments/promoting-a-deployment; V/git ("Production branch", "Preview branches"); `vercel pricing "custom environments"` (reads `https://vercel.com/pricing.md`); V/plans/hobby.

### 1.1 Why A, and how sure

- It is the only free option where staging is built with the development keys. A preview build uses the Preview settings; a production build uses the Production settings; there is no third kind on Hobby (V/environment-variables, "Environments").
- The production build happens at "ship it", after the production migrations are applied, which is the order spec 4.3 asks for.
- Git shows what was released: the release branch is the released commit.
- A and B are the same set-up. B is the fallback for an agent that cannot move a branch (some cloud agents may push only to their own branches; `spike-cloud-agents` answers that).

Vercel documents the mirror image (main is production, a `staging` branch is a preview with its own address). Both use the same two features, each stated as available on all plans: a production branch other than main, and a fixed address per preview branch. Not seen stated anywhere: that main itself may be a preview branch with no ill effect. That is the first thing to try.

Not sure until tried: (a) setting the production branch from the command line (`vercel project update --git-branch <BRANCH>`, Help) before the branch has a deployment; (b) what set-up's very first deployment does when main is not the production branch; (c) how "ship it" behaves right after an undo; (d) whether an agent's commits deploy on Hobby (see 7).

### 1.2 Who can see staging

A new project starts with "Standard Protection" and "Vercel Authentication": every address except the production domains asks the visitor to sign in to Vercel with an account that has access to the project (V/deployments/environments, "Who can view my preview deployments?"; V/deployment-protection). This answers the "not verified" line in `docs/research/nextjs-and-vercel.md`.

- The person sees staging once signed in to Vercel in that browser, phone included.
- A friend does not. A "Shareable Link" lets one in; it is listed for Hobby (V/plans/hobby).
- An agent reads staging with `vercel curl`, which adds the bypass itself (V/deployments/promote-preview-to-production).
- Password protection is a paid add-on and not on Hobby.
- Preview addresses carry `X-Robots-Tag: noindex`. A custom domain given to a branch does not, and can be indexed.

Recommended default: leave the protection on. Staging holds test data on the development database and nobody should stumble on it.

## 2. What undo can reach, how fast, and for how long

| Fact | Where checked |
|---|---|
| Hobby: rollback only to the immediately previous production deployment. Asking for an older one fails with "To rollback further than the previous production deployment, upgrade to pro." | V/instant-rollback; V/cli/rollback |
| A rollback points the production domains at an existing deployment. No rebuild; "takes effect within seconds" | V/instant-rollback; V/deployments/rollback-production-deployment |
| The command is `vercel rollback <deployment> --yes`. It waits up to 3 minutes by default (`--timeout`); `vercel rollback status` reports | Help; V/cli/rollback |
| Only deployments that have served production are eligible. A preview never is | V/instant-rollback, "Eligible deployments" |
| A rollback does not change settings: the old deployment keeps the values it was built with. It does not touch the database | V/instant-rollback |
| **After a rollback Vercel turns off automatic assignment of the production domains.** New production builds are "staged" and do not go live until one is promoted with `vercel promote <deployment>`, which also turns automatic assignment back on | V/instant-rollback, "Undo a rollback" |
| A deployment that was promoted once cannot be promoted again; to return to it, roll back to it | V/deployments/promoting-a-deployment, "Production deployment state" |
| One rollback or promotion at a time per project. A second rollback while one runs is refused (HTTP 409); a job older than 3 minutes no longer blocks | V/instant-rollback |
| Kept for: 30 days by default on Hobby, for every kind of deployment, counted from creation. Kept past that: the deployment that holds the production address, the last 3 ready production deployments, the last 3 deployments created, and the latest deployment of a branch with an open pull request or its own domain | V/deployment-retention |
| A deleted deployment can be restored for up to 30 days from the project's Security settings | V/deployment-retention |
| Deployment storage: 10 GB included on Hobby | `vercel pricing rollback` |

What this means:

- **"Undo that" works once, in seconds, at any age**: the previous production deployment is always among the last three, so it is kept however old it is.
- **A second "undo" in a row has nowhere to go on Hobby.** Going back further means releasing an older commit again: move the release branch back to it, which is a full build with today's production settings. Any commit can be reached that way, in about the time of a deploy.
- **"Undo the undo"** is `vercel promote` of the newer deployment, by the documentation's own example. Whether that works for a deployment that had already been live is one of the trials.
- The release branch in Git still points at the undone commit after a rollback. `plumbwell undo` should say so, and the next "ship it" should compare against what is actually live, not against the branch.
- The staging address is safe from clean-up only while it is among the last three deployments created. An app left alone for more than 30 days may lose its staging deployment (the documentation applies no "last ready" rule to previews on Hobby); a push to main brings it back. `doctor` should know this.

## 3. Settings for each environment

| Fact | Where checked |
|---|---|
| Three environments on every plan: Production, Preview, Development. Each setting names the ones it applies to | V/environment-variables |
| Preview settings apply to every branch that is not the production branch. A setting can also be tied to one branch, and then overrides the general Preview value. Only Preview settings can name a branch | V/environment-variables, "Preview environment variables"; V/cli/env |
| A preview never gets the Production settings, with one exception: **the first deployment of a new project is always a production deployment built with the Production settings**, even from the command line without `--prod` and even from another branch. A failed first deployment still counts as the first | V/deployments/environments, "First deployment" |
| Promoting a preview rebuilds it with the Production settings; "you cannot use your preview environment variables in a production deployment" | V/deployments/promoting-a-deployment |
| A changed setting reaches new deployments only | V/environment-variables |
| Two types. Config stays readable. Secret is write-only after saving (the old name was "Sensitive"). From the command line the default is Secret for Production and Preview and Config for Development. A name starting `NEXT_PUBLIC_` is stored as Config | V/environment-variables/sensitive-environment-variables; V/cli/env, "Type" |
| Secrets are now allowed in Development, but `vercel env pull` cannot read a Secret and writes a placeholder instead | same; V/cli/env |
| A Secret of 32 characters or more is replaced with `[REDACTED]` in build logs | V/environment-variables/sensitive-environment-variables |
| An optional team rule, "Separate Production Secret Values", refuses a Secret whose Production value equals its value elsewhere. Set in the dashboard by the owner of the team | same |
| During a build and at run time `VERCEL_ENV` is `production`, `preview` or `development`; `VERCEL_GIT_COMMIT_SHA` and `VERCEL_GIT_COMMIT_REF` name the commit and branch | V/environment-variables/system-environment-variables |
| At most 64 KB of settings per deployment | V/environment-variables |

For Plumbwell, with option A:

- Development keys go to **Preview** (all branches, so pull-request previews and staging alike). Production keys go to **Production**. No per-branch setting is needed.
- The development secret key is added to Preview only. The person's machine or cloud agent gets it from set-up directly (spec 8.1, step 6), because `vercel env pull` cannot hand back a Secret.
- Set-up order: create the project, write both sets of settings, set the production branch, and only then make the first deployment. Otherwise the first deployment is a production build with no settings, or main goes live on every merge until the branch is changed.
- `doctor` cannot read a Secret back to compare it. It can read the two public values per environment (`vercel env pull --environment production` and `--environment preview`) and compare the Supabase address in each with the two projects on record. For the secret key the only proof is behaviour: an address in the app that reports which Supabase project it reached, or the team rule above. That is a design question for `add-doctor`.

## 4. How "ship it" knows the staged version passed the checks

The commit is the link. From documentation:

- Every deployment made from GitHub records its commit. `vercel list --meta githubCommitSha=<sha>` finds the deployments of a commit; add `--environment preview` or `production`, `--status READY`, `--json` (V/cli/list; Help).
- `vercel inspect <deployment> --json` gives its state; `--wait` blocks until it is ready or failed (Help).
- Vercel writes a commit status on GitHub for each deployment by default, and can send `repository_dispatch` events (`vercel.deployment.success`, `.error`, `.promoted` and others) that carry the commit (V/git/vercel-for-github).
- The checks on GitHub are recorded against the same commit.

So "ship it" can be: take the commit at the head of main; confirm GitHub's checks are green for it; confirm Vercel has a ready preview deployment for it (that is what is at the staging address); move the release branch to exactly that commit, fast-forward only, never a merge commit; wait for the production deployment of that commit to be ready; if it did not go live by itself (after an undo), promote it; confirm the production address answers.

Two further guards:

- **The checks run again inside the production build** (owner's ruling). A build that fails is never given the production address, so production stays on the last good version.
- **Deployment Checks** (V/deployment-checks) make Vercel hold a production deployment until chosen GitHub checks pass on its commit. With a fast-forward the commit is already green, so it would pass at once. The page does not say which plans have it, and adding a GitHub check appears to need the dashboard. Optional; to try.

## 5. The checks in the build step

| Fact | Where checked |
|---|---|
| The build command is the `build` script of `package.json` when there is one, else `next build`. It can be overridden for the project (`vercel project update --build-command`) or in the repository (`buildCommand` in `vercel.json`) | V/builds/configure-a-build; Help |
| A build may run 45 minutes at most, on every plan. A shorter limit: wrap the command in `timeout 15m …` | V/limits; V/builds/configure-a-build |
| Hobby builds on 2 virtual processors with 8 GB of memory and 64 GB of disk | V/builds; V/plans/hobby |
| **Hobby runs one build at a time.** Others queue; on one branch only the newest queued commit is built | V/limits; V/builds, "Concurrency and queues" |
| 100 deployments a day on Hobby, and 100 builds an hour | V/limits |
| **The repository is cloned 10 commits deep** (`git clone --depth=10`) | V/builds |
| Development dependencies are installed. The build cache is kept a month, 5 GB at most | V/builds/configure-a-build; V/limits |
| The build sees the settings of its environment, the secret key included | V/environment-variables |

What follows:

- The checks fit as part of the build command, kept in the repository so that a person cannot lose them by editing a project setting: a `build` script that runs the checks and then `next build`.
- A check that compares against main or reads history sees ten commits at most. A check that needs a browser is unlikely to run. A check that talks to the database would talk to the production database in a production build: the checks in the build should be the ones that need no network.
- Each merge to main builds once, and a release builds once more. A pull request, its merge and a release in quick succession wait for each other on Hobby.
- **Not measured:** what the checks add to a deploy. The template is still a placeholder and no account was available. The trial is written out below.

## 6. Adding a sensitive setting with no prompt

From Help for `vercel env add` and V/cli/env. The value comes from `--value`, or from standard input, or from a prompt. `--sensitive` stores it as a Secret. `--yes` accepts the defaults. `--force` overwrites an existing one. `--environment` takes `production`, `preview`, `development`, or several separated by commas (tool 64.6.0 or later).

Read in the tool's bundled code, not in the documentation and not run: one trailing line ending (LF or CR LF) is removed from a value that arrives on standard input, and the tool says so; standard input is read for half a second and only the first chunk is taken; with `--yes`, a Preview setting applies to all preview branches without asking for a branch.

The form to use: the value on standard input, never on the command line, so that it is not in the shell's history or the list of running programs.

| Shell | From a file | From a variable already set |
|---|---|---|
| bash | `vercel env add NAME --environment production --sensitive --yes < value.txt` | `printf '%s' "$VALUE" \| vercel env add NAME --environment production --sensitive --yes` |
| zsh | the same | the same |
| PowerShell | `Get-Content -Raw value.txt \| vercel env add NAME --environment production --sensitive --yes` | `$env:VALUE \| vercel env add NAME --environment production --sensitive --yes` |
| cmd | `vercel env add NAME --environment production --sensitive --yes < value.txt` | `echo %VALUE%\| vercel env add NAME --environment production --sensitive --yes` |

Notes, from general knowledge of the shells and not from Vercel's pages:

- PowerShell has no `<`. It adds a line ending when it pipes to a program; the tool removes it.
- In cmd there must be no space between the value and the bar, or the space becomes part of the value. The file form is safer.
- `--value "<value>"` is documented and works in all four, but it shows the value on the command line, and cmd (`%`, `^`) and PowerShell (`$`, the backtick) rewrite some characters inside double quotes.
- For the development keys: `--environment preview`. To replace a value: `vercel env update NAME --environment production --yes`, value on standard input.

**Better than any of these:** `plumbwell setup` starts `vercel` itself, with no shell in between, and writes the value to its standard input in one piece at once. The four shells then behave alike and the value is never typed, printed or stored in a file. On Windows the installed `vercel` is a `.cmd` file, which Node.js will not start without a shell; the design must start it through Node.js or with fixed arguments only. To be tried on Windows.

## 7. Connecting the GitHub repository

- **By command:** `vercel git connect [git-url] --yes`, with `--project` to name the project. With no address it uses the repository's own remote (Help; V/cli/git). `vercel link` and `vercel project create <name>` make the project.
- **What it rests on:** Vercel reaches GitHub through its GitHub app, which sees only the repositories the person allowed when installing it (V/git/vercel-for-github, "Missing Git repository"). Installing the app and choosing repositories happens on GitHub's pages. No command for it was found.
- **So the person clicks once.** They open `https://vercel.com/new`. The page lists their repositories, or shows "Configure GitHub App" when there are none and "Adjust GitHub App Permissions" under the list otherwise. GitHub then asks "All repositories" or "Only select repositories", and they press Save. The same page is reached from GitHub: Settings, Applications, Installed GitHub Apps, Configure next to Vercel. A person who chose "Only select repositories" must add each new repository there. A person who signed up to Vercel with GitHub may already have done all of this.
- **Not known:** what the command prints when the app is missing or cannot see the repository. Plumbwell needs that text to turn it into the one instruction above.
- **Hobby limits** (V/limits; V/git): a repository owned by a GitHub organisation cannot be connected; the person must be the owner of a personal repository, not a collaborator. On Hobby a commit deploys only if its author is the owner of the Vercel account; the page says this applies to organisation repositories and not to collaborators on personal ones. **Whether a commit authored by a coding agent under another identity is deployed is not clear from the text**, and matters to every merge.
- After connecting, every push deploys by default. `git.deploymentEnabled` in `vercel.json` can switch branches off by name or pattern (V/project-configuration/git-configuration).

## What looks risky

1. **After an undo, releases stop going live by themselves** until a promote. "Ship it" must always check what is live and promote when needed.
2. **The first deployment is production**, with the Production settings. Set-up in the wrong order puts the starter app live with missing or wrong keys.
3. **A push to the release branch is a release.** GitHub's free plan may not protect a branch of a private repository (not checked here). The guard is in Plumbwell: only `plumbwell ship` moves that branch, and a hook refuses anything else.
4. **Agent-authored commits on Hobby** may be refused deployment (section 7).
5. **One build at a time and 100 deployments a day** on Hobby. A busy agent could queue or, rarely, run out.
6. **The live build is not the staged build.** Same commit, built twice, with different keys. A difference between the two builds is possible, which is why "ship it" verifies the live address afterwards.
7. **Undo is one step.** Two bad releases in a row cannot be undone in seconds.
8. **Reading the tool's code is not a promise.** The stripped line ending and the half-second read are behaviour of version 68.6.0, undocumented.

Not checked at all: whether the Hobby plan's terms allow a commercial app (no statement was found on the pages read; it decides whether a person with paying users must move to Pro); GitHub's branch protection on its free plan; the Deployment Checks plans.

## Trials that wait on the owner

### What the owner provides

- A Vercel account on the Hobby plan, signed up with GitHub.
- A throwaway **private** repository on the owner's **personal** GitHub account (not an organisation), with Vercel's GitHub app allowed to see it.
- A session where the agent may run `vercel login` (the owner opens the link it prints) and may push to that repository. No key is pasted into the conversation.
- Two made-up values to stand for the development and production keys. No real Supabase project is needed.
- For section 6, ten minutes on a Windows machine with PowerShell and cmd, or the owner runs four lines and reports what they see.
- A word on whether the throwaway project and repository may be deleted afterwards. Nothing is deleted without it.

### Steps

Use tool 68.6.0. Record each command, what it printed (keys and identifiers removed) and how long it took.

1. **Project and connection.** In a copy of `templates/default` pushed to the repository: `vercel link --yes --project <name>`, then `vercel git connect --yes`. Record what is printed. Then remove the GitHub app's access to the repository, run it again, and record the message.
2. **Settings.** Add a made-up public value and a made-up secret to Preview and different ones to Production, using the bash form from section 6. Confirm with `vercel env ls` that types and environments are as intended, and with `vercel env pull --environment preview` that the secret comes back as a placeholder.
3. **Release branch before first deploy.** Create the release branch on GitHub at the same commit as main. Run `vercel project update --git-branch <release branch>`. Push a commit to main. Record: is this first deployment production or preview, which settings did it get, and is `<project>-git-main-<scope>.vercel.app` live?
4. **Staging.** Push again to main. Confirm that a preview is built with the Preview values (print `VERCEL_ENV` and the public value on a page), that the main address moves to it, and that the production address does not change. Open the staging address signed out and signed in.
5. **Ship by branch.** `git push origin <sha>:<release branch>`. Confirm `vercel list --meta githubCommitSha=<sha> --environment production` shows the build, that it carries the Production values, and that the production address moves. Time it from push to live.
6. **Ship by promote.** For the next commit, `vercel promote <staging deployment> --yes`, then `vercel inspect <new deployment> --wait`. Compare with step 5.
7. **Undo.** `vercel rollback <previous production deployment> --yes`. Time it until the production address serves the old page. Try to roll back one step further and record the message.
8. **After an undo.** Ship a new commit as in step 5. Confirm it builds but does not go live; run `vercel promote <deployment> --yes`; confirm it goes live and that the release after that goes live by itself again.
9. **Undo the undo.** Roll back, then `vercel promote` the newer deployment. Record whether it is accepted.
10. **A failing check.** Make the build command fail on purpose and ship it. Confirm production stays on the previous version and record what GitHub and `vercel inspect` show.
11. **An agent's commit.** Push a commit to main authored with a name and address that are not the owner's. Record whether Vercel deploys it.
12. **Timing, with and without the checks.** Needs the template with its checks (`add-checks`, `add-template-app`); until then use lint and type-check as stand-ins. Three pushes to main with the build command `next build` alone, then three with the checks in front. For each, take from `vercel inspect <deployment> --json` the time from created to ready, and the build time shown by `vercel list`. Discard the first of each three (cold cache) and report the other two, and the difference. Repeat once for a production build. State the number of dependencies and pages so that the figure can be compared later.
13. **Shallow clone.** In a build, print `git rev-list --count HEAD`. Confirm 10.
14. **Windows.** Run the PowerShell and cmd lines of section 6 with a made-up value containing no special characters, then one containing `%`, `$` and `&`. Read back as Config (`--no-sensitive`) to compare exactly. Then start `vercel` from Node.js without a shell and write the value to its input.
15. **Clean up.** With the owner's yes: remove the settings, disconnect the repository, delete the project. Sign out. Confirm nothing is left running.

## Proposed edits

None of these was made. They wait for the trials, or for the owner's word.

**Product specification** (`docs/spec/01-product-specification.md`)

- 8.1, steps 8 to 11: put "write settings per environment" and "set the release branch" before the first deployment, and say that the first deployment of a new Vercel project is always production.
- 8.1, step 8: say that connecting GitHub needs one click by the person the first time (Vercel's GitHub app), then one command.
- 8.4, second bullet: replace "is a spike" with the answer: the release branch is Vercel's production branch; main is a preview branch, so staging uses the Preview settings. Add that staging is behind a Vercel sign-in by default.
- 4.3, "Undo": add that undo reaches one release back on the free plan, and that a release after an undo is promoted by the command.
- 12.4: mark spike 14 answered from documentation; spikes 6 and 11 partly answered (the form is known; Windows and the timing are not tried).
- 15, new rows, all checked 4 December 2026: staging workflows, first deployment and custom environments (V/deployments/environments); promoting (V/deployments/promoting-a-deployment); rollback (V/instant-rollback, V/cli/rollback); retention (V/deployment-retention); production branch and Hobby's limits on repositories (V/git, V/limits); the GitHub app (V/git/vercel-for-github); setting types (V/environment-variables/sensitive-environment-variables); build limits (V/builds, V/builds/configure-a-build); protection (V/deployment-protection); `vercel --help`, tool 68.6.0, for `env add`, `promote`, `rollback`, `git connect`, `project update`, `list`, `inspect`.

**Open questions** (`docs/build/open-questions.md`), new rows with the default used meanwhile

- What is the release branch called? Default: `release`.
- Does staging stay behind Vercel's sign-in? Default: yes; the agent offers a shareable link when the person wants to show someone.
- What does a second "undo" in a row do? Default: it says that only one step can be undone at once, and offers to release an older version again, which takes a few minutes.
- Is the free plan allowed for an app with paying users? Default: not assumed; the first-release checklist tells the person to read Vercel's terms. To check.

**Decisions** (`docs/build/decisions.md`), once tried: a row recording that staging and production are held apart by a release branch, and why a staged production deployment was refused (it uses the production database).

**Other research** (`docs/research/nextjs-and-vercel.md`)

- "Not verified", first line: answered. A new project starts with Standard Protection and Vercel Authentication.
- Rule 29 ("merging to `main` goes to production") is Vercel's default and not what Plumbwell does; note the release branch beside it.
- Rule 31: add that on Hobby rollback reaches one step, and that a promote is needed after it.
- Rule 26: the type is now called Secret; "Sensitive" is the old name and still the name of the flag.

**Other changes** (`openspec/changes/`)

- `add-setup-vercel`: the order of its steps (settings and release branch before the first deployment); the one click for the GitHub app and the message when it is missing; the development secret key goes to Preview only; start `vercel` without a shell and write values to its input.
- `add-ship-and-undo`: "ship it" moves the release branch to the staged commit, fast-forward only, with promote as the fallback; it always checks what is live and promotes when automatic assignment is off; "undo" reaches one step; the release branch can disagree with what is live after an undo; a hook refuses any other push to the release branch.
- `add-check-runners`: the checks go in the `build` script, in the repository; only checks that need no network, no browser and no more than ten commits of history; one build at a time on Hobby.
- `add-doctor`: a Secret cannot be read back, so "neither is crossed" is checked on the public values and by asking the running app; staging can be cleaned up after 30 quiet days.
- `docs/build/roadmap.json`: no dependency changes.
