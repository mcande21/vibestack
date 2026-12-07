# Research: what the first wave found

Date: 4 December 2026. Status: a summary for the owner of nine research documents. Nothing in the product specification outside its section 15 has been changed.

**The owner ruled on every question here on 7 December 2026.** The rulings are in `docs/build/decisions.md` and against D21 to D48 in `docs/build/open-questions.md`; the product specification (0.12.0) and the changes carry them. What follows is the record of what was found.

## Conclusion

The design holds, with five places where it does not match what was found. Each needs the owner's ruling before the changes that depend on it are designed.

1. **In a cloud agent the repository comes first.** A cloud agent cannot create a GitHub repository, and work outside one is lost with the machine. The journey in the specification scaffolds first (D22).
2. **A cloud agent may not reach the database's own port, and Supabase signs in there with a token, not a link.** Migrations from a cloud agent may need a road that uses only web traffic (D23, D24).
3. **Access-rule tests do not run through the Supabase command without Docker.** Every other database command does. Two separate trials agree (D25).
4. **Staging and production can be held apart on Vercel's free plan by a release branch, but undo reaches only one release back,** and the free plan has three walls that set-up does not yet know about (D28, D29, D31).
5. **The third supported agent may have changed its name and its folders.** Two research passes report it; nobody has checked by hand (D21).

Most of this is from documentation. Only what the last column marks "tried" was run, and nothing was run against a real account: there were none to use. The trials that wait are listed in each document under "Trials that wait on the owner".

The three things built in the same wave (the `plumbwell` command's contract, the template app, the catalogue of 47 rules) are not affected by any of the five.

## What the research contradicts

| Specification | What it says | What was found | How sure | Question |
|---|---|---|---|---|
| 4.1, 5.5 | The agent scaffolds, deploys to a temporary address, then sets up GitHub | A cloud agent cannot create a repository; the session must be opened on one, so the repository comes first there | Documentation, and one container | D22 |
| 8.1 step 2, 9.2 | Sign-ins in a cloud agent are by a link | Supabase's link sign-in needs a terminal; with none it must be a token. GitHub and Vercel use a device code | The tool's help, 3.5.0; not tried signed in | D23 |
| 8.1 step 7 | Migrations are applied with the Supabase command | `db push`, `db reset` and `test db` use the database's own port, which was refused in the container tried | Tried in one container; not against a hosted project | D24 |
| 9.2 | The agent shows the running app by its environment's web preview | No supported agent documents a web preview for a cloud session; the deployed address is the dependable answer | Documentation only | None; a wording matter for the owner |
| 9.2, 5.4 | `doctor` checks that the network hosts are reachable | Two of the three agents block the Supabase and Vercel hosts by default, so a blocked host is most people's first finding | Documentation only | D32 |
| 9.2, 5.4 | `doctor` checks a secret is present and well formed | One agent's safest store cannot be read back; a token is better checked by one signed-in request | Documentation only | D23 |
| 7.4 | Policy tests run through the Supabase command against the hosted project, with no Docker | `supabase test db --remote` needs Docker, except in an experimental mode on Linux and Apple silicon | Tried twice against a database address, tool 3.5.0 | D25 |
| 7.3, 7.6 | The advisors check uses `supabase db advisors` | The tool says that command is planned for deprecation in favour of `supabase issues` | The tool's own output | D27 |
| 8.4 | There is no local database, because that needs Docker | A local Supabase ran with no Docker in the experimental mode | Tried on Linux | D26 |
| 8.1 step 4 | Where the generated database password is kept is a spike | It need not be kept at all when every command uses a signed-in session | Documentation only | None yet; to try |
| 8.2 | The Marketplace path may be fully drivable from the command line | A person must accept terms in a browser | Documentation only | None; the alternative path stays an alternative |
| 8.4 | How staging is kept apart from production is a spike | A release branch as Vercel's production branch; main is staging on the Preview settings and the development keys | Documentation only | D28 |
| 8.1 steps 8 to 11 | Connect, write settings, deploy | The first deployment of a new Vercel project is always production, so settings and the release branch must come before it. Connecting GitHub needs one click by the person the first time | Documentation only | D28 |
| 4.3 | "Undo" puts the previous version live | On the free plan it reaches one release back; a release after an undo must be promoted | Documentation only | D29 |
| 8.4 | Staging is an address the person opens | A new project puts every address but production behind a Vercel sign-in | Documentation only | D30 |
| 8.1 step 8, 10 | No wall is listed for the repository's owner | Vercel's free plan refuses a repository owned by a GitHub organisation, and may not deploy a commit an agent authored | Documentation only | D31 |
| 8.4, "the cost" | The app uses both free Supabase projects | The limit is counted for the person across every organisation they own or administer; a paused project does not count | Documentation only | D46 |
| 9.1 | Cursor is the third supported agent, with `.cursor/` folders | Its documentation redirects to a product called Grok Build, whose terminal program reads other folders | Two passes saw the redirect; not checked by hand | D21 |
| 9.1, 6.2, 7.2 | Pinned skills live in `.agents/skills/` | One agent documents only `.claude/skills/` for a project; another agent's project MCP file exists where the table says it does not | Documentation only | D34 |
| 6.2 | Superpowers' plugin loads `using-superpowers` through a hook | True for two of its three plugins; with the plugin on, skills are listed twice | Documentation only | D35 |
| 7.5, design checks | The rendered scan finds about three times as much; the source scan takes about a second | The rendered scan is the only one that can measure; 8 of 62 rules can block, and only one of those runs without a browser. Source scan about a tenth of a second | Tried, 22 pages, one cloud environment | D38, D40 |
| 7.5 | The template uses shadcn's stock colours | The stock red button fails contrast at 4.0 to 1 | Tried | D38 |
| 7.1, FR-FLOW-001 | `AGENTS.md` in a generated app is Plumbwell's guide | `next dev` writes its own blocks into that file | Tried, `next` 16.5.0 | D37 |
| 7.6 | The conventions cover outside services and testing | The accepted base set has no rule for either | The catalogue as built | D41 |
| 12.2 | The template layer runs on three operating systems on every commit | A macOS minute costs about ten times a Linux minute | Documentation only | D43 |

## What was confirmed

- `db push`, `db advisors`, `gen types`, `db reset` and `db query` run with the remote flag and no Docker (tried).
- A fresh copy of the template installs, type-checks, lints, tests and builds with no edits in under half a minute (tried).
- All three agents treat exit code 2 from a hook as a block, so one adapter shape serves them (documentation).
- The account-less deploy, device-code sign-in for GitHub and Vercel, and settings per environment are as the specification describes (documentation).
- A fast loop exists for both halves of the work: about 3 seconds for the commands and 2 to 3 seconds for access-rule tests in an in-process Postgres (tried).

## What waits on the owner

1. **Rulings** on D21 to D48 in `docs/build/open-questions.md`. D21, D22, D24, D25 and D28 shape the most changes.
2. **A check by hand** of the third agent's name and documentation (D21).
3. **Throwaway accounts**: a GitHub account, a Supabase account with both free projects unused, and a Vercel account on the free plan connected to a private repository the account owns. With a yes to create and delete two Supabase projects.
4. **Sessions** in each supported cloud agent, and a Windows and a macOS machine, for the trials each document lists.
5. **Leave to run agents with no person present**, with a key capped at five US dollars, for the first trial (D47).
6. **The sandbox accounts** for testing set-up, if the design in `docs/research/testing-cloud-sandbox.md` is accepted (D46).

## The documents

`cloud-agents.md`, `agent-surfaces.md`, `supabase-automation.md`, `vercel-release.md`, `design-tools.md`, `testing-command-loop.md`, `testing-app-loop.md`, `testing-cloud-sandbox.md` and `testing-agent-runs.md`, all in this folder. Each ends with the edits it proposed; this pass applied the sources, the questions and the corrections to later changes, and left the specification's other sections for the owner.
