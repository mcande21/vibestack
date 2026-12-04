# Supabase set-up with no Docker and no dashboard

Research for the change `spike-supabase-automation` (spec 8.1, 8.2; spec 12.4, spikes 3, 5, 7 and 10). First version, 4 December 2026, Supabase command-line tool 3.5.0. **No Supabase account was available**, so nothing here was run against a hosted project. Each answer says how it is known:

- **Tried**: run on 4 December 2026 in a cloud agent's container with no Docker engine, with no sign-in and no key.
- **Read in the tool**: read from the tool's own help, its built-in agent guidance (`supabase skill display`) or the code inside the 3.5.0 program.
- **From documentation, not tried**: read on 4 December 2026 at the address given.

## Conclusion

1. **`db push`, `db advisors`, `gen types`, `db query`, `db reset` and `migration list` do not need Docker when `--remote` is passed.** Tried against a stand-in database by address. Not yet tried against a hosted project.
2. **`test db --remote` needs Docker in the tool's default mode.** It connects to the remote database, turns on pgTAP, and then tries to start a Docker container to run the test runner. Tried: it fails with `DockerRunError`. The specification's assumption (7.4, spike 10) is wrong as written.
3. **There is a way round, but it is marked experimental.** With `SUPABASE_EXPERIMENTAL_STACK=1` the same command runs a test runner the tool downloads itself, with no Docker. Tried: three access-rule tests passed. It works only on Linux (amd64, arm64) and Apple-silicon Macs. On Windows and Intel Macs it still uses Docker. Supabase says the feature's flags and output may change between releases.
4. **The same experimental mode runs a whole local Supabase (database, sign-in, Data API) with no Docker.** Tried: it started in about 3 seconds, a reset took under 3 seconds, and the access-rule tests ran against it. "A local database needs Docker" (spec 8.4, decision record 0009) is no longer true on those three platforms. This is new and the owner should know it before the design hardens.
5. **A bigger risk than Docker: the network.** `db push`, `test db` and `db reset` talk to the database over Postgres's own port (5432 or 6543), not over HTTPS. In this cloud agent's container that port was refused. `db advisors`, `issues`, `gen types` and `db query` go through Supabase's web API when given a project, so they should work wherever HTTPS does. Whether migrations can be applied from a cloud agent at all is the first thing to try with an account.
6. **When an agent runs the tool, every change to a hosted project stops and asks.** The tool detects an agent, never prompts, and fails with "Confirmation required" until the command is re-run with `--yes`. This applies to `db push`, `test db`, `db reset`, a writing `db query` and `config push`. Plumbwell's commands must pass `--yes` themselves for development and ask the person for production.
7. **Recommendation for access-rule tests:** test through the app's own client, signed in as two test people, against the development project. It needs no Docker, no Postgres port and no experimental flag, and it tests exactly what a signed-in person's browser could do (decision record 0007). Offer the pgTAP route as the faster option where the platform supports it. The comparison is under question 2.
8. **The database password does not need to be kept.** The tool's guidance says database commands work with a sign-in alone. Generate one at creation, hand it to Supabase, and do not store it.
9. **The sign-in addresses can be set with no dashboard**, by `supabase config push` or by Supabase's Management API. From documentation, not tried.
10. **The Vercel Marketplace path still needs a person in a browser** and brings a `POSTGRES_URL` the design rules out. Not worth keeping as the alternative for the first phase.

## What was tried, and on what

- **The machine.** A cloud agent's Linux container (amd64), Node.js 22. The Docker client program is present (29.9.3) but there is no Docker engine and no socket: `docker info` fails with "failed to connect to the docker API". The Supabase tool talks to the engine through that socket, so for the tool this is a machine without Docker. A machine with no Docker program at all was not available.
- **The tool.** `npm install --save-exact supabase@3.5.0` in a scratch folder. `supabase --version` prints `3.5.0`. It ran with its own empty home folder, telemetry off, no sign-in and no token.
- **The stand-in database.** A plain PostgreSQL 16 on `127.0.0.1`, given the roles `anon` and `authenticated` and an `auth.uid()` function by hand, reached with `--remote=<database address>`. It shows what the tool itself needs. It does not show how a hosted project behaves (its pooler, its roles, its permissions).
- **The local Supabase.** Started with `SUPABASE_EXPERIMENTAL_STACK=1 supabase start --runtime native`. This is Supabase's real database image contents, run as ordinary processes.
- **Cleaned up.** Both databases were stopped and deleted, the one system package installed for the trial (pgTAP for the stand-in) was removed, and nothing was committed.

## The questions

### 1. Do the four commands run against a remote project with no Docker?

**Which flag.** Read in the tool (`--help` of each, 3.5.0): `db push`, `db advisors`, `gen types`, `test db`, `db reset`, `db query`, `db lint`, `issues` and `migration list` are "Local by default. Pass `--remote` for the linked project, or `--remote=<ref|branch|url>`." The tool's guidance says never to use `--local`, `--linked`, `--project-ref` or `--db-url`; the documentation says they still work in version 3 and are removed in version 4.

**With nothing linked and no sign-in** (tried; all exit 1):

| Command | With no flag | With `--remote` | With `--remote=<a project>` |
|---|---|---|---|
| `db push` | Looks for the local database: "Make sure Docker is running, then run: supabase start" | "Cannot find project ref. Have you run supabase link?" | "IPv6 is not supported on your current network": it wants a direct database connection |
| `db advisors` | Same Docker message | Same link message | "Access token not provided": asks for a sign-in |
| `gen types` | "failed to connect to the docker API" | Same link message | Asks for a sign-in |
| `test db` | Same Docker message as `db push` | Same link message | Same IPv6 message as `db push` |
| `db reset` | Not run | Same link message | Same IPv6 message |
| `db query`, `issues` | Not run | Same link message | Ask for a sign-in |
| `projects create`, `projects list`, `link`, `config push` | Ask for a sign-in | | |

So a command asks for Docker only when `--remote` is left off. With it, the first thing each asks for is a linked project, then a sign-in or a database connection. None asked for Docker at that stage.

**Against the stand-in database, no Docker** (tried):

| Command | Result |
|---|---|
| `db push --dry-run --remote=<address>` | Listed the migration. Exit 0 |
| `db push --remote=<address>` | "Confirmation required ... running in agent mode. Nothing was changed." Exit 1 |
| `db push --yes --remote=<address>` | Applied the migration. Exit 0, 0.6 s |
| `gen types --remote=<address>` | Printed the TypeScript types. Exit 0 |
| `db advisors --remote=<address>` | "No issues found". Exit 0. Prints that the command "is planned for deprecation"; it names `supabase issues` instead |
| `issues --remote=<address>` | Security and performance checks complete; health checks "require a remote project". Exit 0 |
| `migration list --remote=<address>` | Listed local and applied versions. Exit 0 |
| `db reset --yes --remote=<address>` | Dropped everything and began re-applying. No Docker asked for. See question 7 |
| `db lint --remote=<address>` | Reached the database; failed only because the stand-in lacks the `plpgsql_check` extension |
| `test db --yes --remote=<address>` | Connected, turned on pgTAP, then: `DockerRunError: failed to inspect docker image: failed to connect to the docker API` |
| `SUPABASE_EXPERIMENTAL_STACK=1 supabase test db --yes --remote=<address>` | "All tests successful. Files=1, Tests=3. Result: PASS". Exit 0 |

**Why `test db` differs.** Read in the tool and in its documentation (`https://supabase.com/docs/reference/cli/supabase-test-db`: "Runs `pg_prove` in a container"): the tests are run by a separate program, `pg_prove`. In the default mode the tool starts it in a Docker container whatever the target. In the experimental mode it downloads its own copy (about 380 MB, from `github.com/supabase/slim-services` releases) for Linux amd64, Linux arm64 and Apple-silicon macOS. The tool's design notes say: "Windows and Intel Mac have no native postgres artifact, so dump/squash/prove run a one-shot Docker client" (`https://github.com/supabase/cli`, `docs/adr/0025-ephemeral-postgres-for-schema-tooling.md`).

**How sure.** Sure that the tool itself needs no Docker for every command but `test db`, and sure that `test db` needs it in the default mode: both tried. Not yet known for a hosted project: whether the connection gets through (conclusion 5), and whether a signed-in session is allowed to turn on pgTAP and run the tests without the database password.

**Two things the trial showed on the way.**

- On the real Supabase database, a new table in `public` is granted in full to the signed-out role (`anon`) and the signed-in role unless the migration takes it back. Tried on the local Supabase: a table whose migration granted only `select, insert` to `authenticated` still showed every right for `anon`. The access-rule test "the signed-out role has no grant" failed because of it. The local configuration file names the setting: `auto_expose_new_tables`, "Left unset, a fresh project falls back to `true`", "matching the cloud default". The starter migration must revoke, or set that to `false`. This confirms candidate convention 29 in `docs/research/supabase.md`.
- The tool prints machine-readable JSON when it detects an agent, including for errors (`code`, `message`, `suggestion`). Plumbwell's checks can read the `code` instead of matching text.

### 2. What runs the access-rule tests?

`test db` cannot be the answer everywhere under the owner's rule. The choices:

| | A. Through the app's own client | B. `test db` in experimental mode | C. SQL through `db query` | D. The experimental local Supabase |
|---|---|---|---|---|
| What it is | A test signs in as two test people with `supabase-js` and checks what each can read and write in the development project | pgTAP files in `supabase/tests`, run with `SUPABASE_EXPERIMENTAL_STACK=1 supabase test db --yes --remote` | A SQL file that sets the role and the person, asserts, and rolls back, sent with `supabase db query --remote -f` | The same pgTAP files, run against a local Supabase started with no Docker |
| Docker | Never | None on Linux and Apple silicon; needed on Windows and Intel Macs | Never | Same as B |
| Network | HTTPS only | Postgres port | HTTPS (through Supabase's web API, when given a project) | None |
| Stable? | Yes: the published client | Experimental: may change between releases | The API endpoint behind it is marked beta | Experimental |
| Touches development data | Creates and removes test people and rows | Turns pgTAP on and off; tests roll back | Rolls back | Nothing hosted |
| What it proves | What a real signed-in person can do, grants and Data API included | The policies, in the database | The policies, in the database | The policies, in a copy of the database |
| Tried | No | Yes, on the stand-in | No | Yes |
| Cost | Slowest; needs test people set up and cleaned; needs the secret key or sign-up without email confirmation to create them | A 380 MB download; a flag Supabase may change | We write the runner and the output format ourselves | A second place for the schema to live; the download; not on every platform |

**Recommendation: A, as what the library entry ships.** It is the only one that works on every platform and in a cloud agent with HTTPS only, and it tests the thing decision record 0007 says matters: what a signed-in person's browser would get. It rules out testing database-only details (a function's rights, a trigger) directly; those stay with the advisors. Offer B as a faster extra where it works, once Supabase stops calling it experimental.

**How sure.** The comparison is sound on what was tried (B and D). A and C are not tried: they wait on an account. Supabase's testing overview (`https://supabase.com/docs/guides/local-development/testing/overview`) describes both pgTAP and tests "through the same client your app uses", so A is a documented approach, not our invention.

### 3. Can the sign-in addresses be set with no dashboard?

Yes, two ways. From documentation and the tool's help, not tried.

- **`supabase config push`** (read in the tool): pushes what `supabase/config.jsonc` declares to the linked project, or `--remote=<ref>` for another. The file has `auth.site_url` and `auth.additional_redirect_urls`. It shows the difference and needs `--yes` when not interactive. It needs the permissions `auth_config_write` and `project_admin_write`. It reuses the tool's sign-in, so Plumbwell never handles the token.
- **The Management API**: `PATCH https://api.supabase.com/v1/projects/{ref}/config/auth` with `site_url` and `uri_allow_list`, both strings (`https://supabase.com/docs/reference/api/v1-update-auth-service-config`). The caller must hold the token itself.

The allow-list takes patterns. Supabase's page gives `http://localhost:3000/**` and, for Vercel previews, `https://*-<team-or-account-slug>.vercel.app/**` (`https://supabase.com/docs/guides/auth/redirect-urls`).

**Recommendation:** `config push`, because the token stays inside the tool. Development gets the staging address as its site address, with `localhost` and the preview pattern allowed; production gets the production address only.

**Not known:** how one configuration file carries different addresses for two projects; whether `uri_allow_list` is comma-separated (the page says only "string"); whether `config push` changes anything beyond what we mean it to. All three are trials.

### 4. Can two projects be created with no prompt? How long? What does the free plan say?

- **No prompt.** Read in the tool: `supabase projects create <name> --org-id <id> --db-password <password> --region <region>`. With every flag given there is nothing left to ask, and in agent mode the tool never prompts. Needs the permission `organization_projects_create`. Whether it also demands `--yes` is not known. Not tried.
- **The API** is `POST https://api.supabase.com/v1/projects` with `name`, `organization_slug` and `db_pass` required; `region` is marked deprecated in favour of `region_selection` (`https://supabase.com/docs/reference/api/v1-create-a-project`). From documentation, not tried.
- **How long.** The documentation gives no time. It says to poll `GET /v1/projects/{ref}/health` until each service is `ACTIVE_HEALTHY` before configuring it (`https://supabase.com/docs/guides/integrations/supabase-for-platforms`). Not tried.
- **The free plan.** "You are granted two free projects. The project limit applies across all organizations where you are an Owner or Administrator." "Paused projects do not count" (`https://supabase.com/docs/guides/platform/billing-on-supabase`; the same in `.../platform/billing-faq`). So the limit is per person, not per organisation: a second organisation does not give a second pair. The create endpoint lists a `402` response; the wording the tool prints when both are used is not documented. Not tried.

**How sure.** The flags and the limit: sure. The time, the message and the `--yes` question: unknown until tried.

### 5. Where should the database password live?

**Recommendation: nowhere.** Generate a long random one at creation, pass it straight to `projects create`, and do not write it down.

- Read in the tool's guidance: "Database commands such as `db push`, `db pull`, `migration list`, and `migration repair` work with an access token alone ... the CLI creates a temporary login role. Pass `--password` ... only if the CLI reports a password, login, or temporary-role failure". The help of `db push` agrees: with `--remote` and without `--password` it needs the permission `database_write`.
- The app never needs it: there is no `DATABASE_URL` (spec 7.4).
- If it is ever needed, the person resets it in the dashboard. Supabase's page for platforms says it cannot be changed by the API.
- This fits decision record 0011: Plumbwell stores no secret of its own.

**How sure.** Fairly. Not tried against a hosted project, and the guidance does not list `test db` or `db reset` among the commands that work with a sign-in alone.

### 6. Can the Vercel Marketplace create the project from the command line?

Not end to end. From documentation, not tried.

- Supabase's page still says: "Projects can only be created from the Vercel dashboard" (`https://supabase.com/docs/guides/integrations/vercel-marketplace`).
- Vercel documents `vercel integration add <name>` with flags for unattended use, but accepting an integration's terms "requires an interactive terminal and human confirmation", and `--yes` is "only supported for the `neon` integration" (`https://vercel.com/docs/cli/integration`, last updated 17 September 2026).
- The Marketplace puts `POSTGRES_URL` and its relatives into the Vercel project, which spec 7.4 rules out, and ties one Supabase organisation to one Vercel team, which does not fit one development and one production project wired to different environments.

**Recommendation:** keep decision record 0008 and stop treating the Marketplace as the alternative for the first phase. One command would settle the remaining doubt: `vercel integration add supabase --help`.

### 7. How is a development database emptied and brought back?

**`supabase db reset --yes --remote=<development project>`.**

- From documentation (`https://supabase.com/docs/reference/cli/supabase-db-reset`): "a SQL script is executed to identify and drop all user created entities in the remote database", then the migrations are applied and the seed files run. Custom roles are kept. It asks once; an agent must pass `--yes`.
- Tried against the stand-in: it needed no Docker, refused without `--yes`, and with it dropped the schema and began re-applying in 0.6 seconds. (It then failed because it had also dropped the stand-in's hand-made `auth` schema. That is a fault of the stand-in, not a finding about Supabase.)
- Tried on the local Supabase: `supabase db reset` took 2.7 seconds.
- Read in the tool's guidance: "Never run `db reset --remote` unless the user explicitly asks for it." Plumbwell must make it impossible to aim this at production: always the full `--remote=<ref>`, never the bare flag, and a refusal when the ref is the production project.

**Not known:** how long it takes on a hosted project; whether it removes signed-up people (rows in `auth.users`) and stored files; whether it gets through from a cloud agent (Postgres port). A reset that needs only HTTPS would be SQL through `db query`, which we would have to write.

## Trials that wait on the owner

**What the owner provides**

1. A Supabase account with both free projects unused, or a throwaway organisation.
2. An access token for it, placed where the agent's environment keeps secrets under the name `SUPABASE_ACCESS_TOKEN`. Never pasted into a conversation.
3. A yes to creating two projects, and a separate yes to deleting them afterwards.
4. Hosts the agent's environment must allow: `api.supabase.com`; the project's pooler host (`aws-<n>-<region>.pooler.supabase.com`, ports 5432 and 6543); `github.com` for the test runner's download. If the environment cannot allow a non-HTTPS port, that is itself the finding.
5. If one is to hand, a Windows or Intel Mac machine with no Docker, for the last trial.

**The commands, in order.** `<org>`, `<dev>` and `<prod>` are the organisation and the two project refs; they are never written into a document.

```bash
npm install --save-exact supabase@3.5.0
npx supabase --version
npx supabase orgs list

# Question 4: no prompt, how long, the free plan's message
time npx supabase projects create plumbwell-spike-dev  --org-id <org> --db-password "$(openssl rand -base64 24)" --region <region>
time npx supabase projects create plumbwell-spike-prod --org-id <org> --db-password "$(openssl rand -base64 24)" --region <region>
npx supabase projects list                 # repeat until both are ACTIVE_HEALTHY; note the minutes
npx supabase projects api-keys --remote=<dev>      # without --reveal
# Only with the owner's yes: a third create, to record the exact refusal. Delete it at once if it succeeds.

# Questions 1 and 5: no Docker, no password, from a cloud agent
npx supabase db push --dry-run --remote=<dev>
npx supabase db push --yes --remote=<dev>
npx supabase migration list --remote=<dev>
npx supabase gen types --remote=<dev>
npx supabase db advisors --remote=<dev> --type security --fail-on warn
npx supabase issues --remote=<dev> --type security --fail-on warning
npx supabase db query --remote=<dev> --read-only "select 1"

# Questions 1 and 2: the access-rule tests
npx supabase test db --yes --remote=<dev>                                  # expected: a Docker error
SUPABASE_EXPERIMENTAL_STACK=1 npx supabase test db --yes --remote=<dev>    # expected: runs
npx supabase db query --yes --remote=<dev> -f supabase/tests/<one file>.sql   # choice C
# Choice A: a short script with supabase-js, two test people, the publishable key.

# Question 3: sign-in addresses
npx supabase config push --yes --remote=<dev>      # after setting auth.site_url and auth.additional_redirect_urls
npx supabase config diff --remote=<dev>
curl -sS -X PATCH "https://api.supabase.com/v1/projects/<prod>/config/auth" \
  -H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN" -H "Content-Type: application/json" \
  -d '{"site_url":"https://<production address>","uri_allow_list":"https://<production address>/**"}'

# Question 7: reset, timed, after signing up one test person
time npx supabase db reset --yes --remote=<dev>

# Afterwards, with the owner's yes for each
npx supabase projects delete <dev>
npx supabase projects delete <prod>
```

Also to try, with no account: `vercel integration add supabase --help` (question 6), and the first block of commands on a Windows or Intel Mac machine with no Docker.

## Proposed edits

Not made. Each waits on the owner.

**Product specification**

- **7.4**, "No `DATABASE_URL` and no Docker": policy tests do not run through the Supabase command without Docker on every platform. Say that migrations, advisors and generated types use `--remote`, and that access-rule tests run through the app's own client (if the recommendation is accepted). Add that an agent's run needs `--yes`.
- **8.1**, step 4: "Generated passwords; where they are kept is a spike" becomes "generated and not kept", once tried.
- **8.2**: the "Fully CLI-drivable" row becomes "No: a person accepts terms in a browser"; note the `POSTGRES_URL` conflict.
- **8.4**: "There is no local database, because that needs Docker" is no longer true on Linux and Apple silicon. Reword to the real reasons that remain (previews and staging need a hosted database; one place for the schema), or reopen it.
- **12.4**: spike 10 answered (no, not in the default mode); spikes 3, 5 and 7 answered from documentation, to confirm; add a spike: "Can a cloud agent reach the database's own port, and if not, how are migrations applied?"
- **15**, new rows, all checked 4 December 2026: remote flag and Docker behaviour (`supabase <command> --help` and trial, tool 3.5.0); `test db` runs `pg_prove` in a container (`supabase.com/docs/reference/cli/supabase-test-db`); the experimental local mode (`supabase.com/docs/guides/local-development/running-multiple-local-projects`); remote reset (`.../reference/cli/supabase-db-reset`); sign-in address fields (`.../reference/api/v1-update-auth-service-config`, `.../guides/auth/redirect-urls`); project creation (`.../reference/api/v1-create-a-project`, `.../guides/integrations/supabase-for-platforms`); connection ports (`.../guides/database/connecting-to-postgres`); the free-plan row should say the limit is per person across organisations.

**`docs/build/open-questions.md`**, new rows

| Question | Default meanwhile |
|---|---|
| May Plumbwell rely on a Supabase feature marked experimental (`SUPABASE_EXPERIMENTAL_STACK`)? | No. Use it only as an optional faster path |
| What runs the access-rule tests? | Tests through the app's own client against development |
| If a cloud agent cannot reach the database's port, how are migrations applied there? | Through the agent's Supabase connection (MCP `apply_migration`) or continuous integration; the command-line tool on a person's machine |
| Now that a local Supabase runs with no Docker on some platforms, is "no local database" still the rule? | Yes, unchanged, until the mode is no longer experimental |
| Is `supabase issues` or `supabase db advisors` the advisors check? `db advisors` is "planned for deprecation" | `db advisors` for now; both take `--remote` and `--fail-on` |

**`docs/build/decisions.md`**: a row for "the database password is generated and not kept" once tried; a row recording that decision record 0009's reason "a local database needs Docker" has changed (the record itself is not edited).

**Other research documents**

- `docs/research/conventions-catalogue.md`, the Docker note: "Still to try: whether `test db --remote` runs with no Docker" is answered: no in the default mode.
- `docs/research/supabase.md`: `db advisors` is planned for deprecation; convention 11's check (`supabase test db`) needs Docker; convention 29 is confirmed by trial.

**Other changes**

- `add-checks`: the advisors check should read the tool's JSON `code`; decide between `db advisors` and `issues`; every database check passes the full `--remote=<ref>`.
- `add-setup-supabase`: no stored database password; `config push` for the sign-in addresses; poll for `ACTIVE_HEALTHY`; pass `--yes` for development and ask the person for production; say before creating that the two-project limit is per person.
- `add-auth-and-starter-schema`: the starter migration revokes the default grants on each table (or the configuration sets `auto_expose_new_tables` to `false`).
- `research-test-app-loop`: the reset answer (question 7), the port risk, and the local Supabase that needs no Docker.
- `docs/build/roadmap.json`: no dependency changes.
