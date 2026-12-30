# Design: The concierge

## Relies on

- `docs/conventions.md`, sections 3 (a skill holds judgment and wording; one source for anything copied) and 7 (name the outcome). It proposes no change to them.
- Decision records 0001, 0003, 0010 and 0011.
- Product specification, sections 4.1, 4.6, 5.2, 6.3, 6.4, 7.1, 7.2, 8.1, 9.2 and 11.1; `skills/AGENTS.md`.
- The owner's rulings of 7 December 2026 in `docs/build/decisions.md`: in a cloud agent the repository comes first (D22), and Supabase signs in there with a token kept where the agent's environment keeps secrets (D23).
- `docs/research/cloud-agents.md`, for how each service signs in with no browser on the agent's machine.

## The contract other changes rely on

**Skill:** `plumb-concierge`, written in `skills/plumb-concierge/`. It is to be copied to `.agents/skills/plumb-concierge/` in a generated app; `pnpm skills:copy` makes the copy (added by `add-skill-checks` on 30 December 2026).

**Files:** `SKILL.md` (114 lines), `references/voice.md` (the eight voice rules with a good and a poor example of each, and one whole message) and `references/accounts.md` (for each of the three services: what it is for in a sentence, what the person sees on each page, about how long it takes, what is most often missed, and the address to fall back on).

**Description line** (all an agent sees before loading): use it whenever the next step can only be done by the person: an account, a sign-in, an approval, a code or a click on a service's page, or when a `plumbwell` command exits 10; and when the person says "done" after such a step. Keys are left out of the line until `add-secret-capture` adds its section.

**How it reads a payload** (the agent contract, `add-runtime-cli`):

| Key | What the concierge does with it |
|---|---|
| `say` | The body of the message, as written |
| `url` | Given in full, on its own line. Optional in the contract as built (`packages/plumbwell/src/result.ts`): where it is missing, the skill falls back to `references/accounts.md`, and guesses nothing if the step is not there |
| `step` | Not shown; used to choose what the person will see and how long it takes |
| `verify` | Run after the person replies, before anything else. Optional as built: where it is missing, the skill runs `plumbwell doctor --json` and reads the same item |
| `then` | Run when `verify` passes |

A command that needs a person therefore owns its wording. The skill adds only the parts of the voice a payload does not carry: why, once; what the person will see; how long; what to reply; and holding the next step back until this one is checked.

`doctor` puts the same keys at the top of its document on exit 10, so the skill reads both the same way. A failed command (exit 1) is told with its `say`; the details come from `--debug`, only when asked for.

**Order of accounts:** GitHub, then Supabase, then Vercel, the last two offered "Continue with GitHub" (spec 4.1, FR-CONC-001). The order is the command's; the skill keeps to it and does not name the next service until this one is checked. In a cloud agent with no repository, the repository is the first step of all (D22). The skill says this as "a machine that is not the person's own", and names no agent.

**Sign-ins:** GitHub and Vercel by a link, or a link and a code the command prints; the code is shown, since it is made to be. Supabase by an access token wherever the link cannot finish (D23): the person makes it and places it where the agent's environment keeps secrets, never in chat. This is a sign-in, so it is here; the keys an app needs for other services stay with `add-secret-capture`.

**Later changes add sections, not skills:** `add-secret-capture` (keys), `add-error-catalogue` (limits and recovery) and `add-library-foundation` (connecting a service) each add a short section or reference file here.

## Choices

- **The command's link always wins; the skill holds a short list to fall back on.** Links live in the commands, so one release mends a broken one (spec 5.2, 10). But `url` is optional in the contract, the set-up commands are not built, and a message must always carry the exact address. So `references/accounts.md` holds the eight addresses below, used only when a result carries none. This differs from the first design, which held no links.
- **"Done" is never believed.** The check is cheap and the cost of going on from a false "done" is a confusing failure three steps later.
- **The bundle offer is made once, and remembered the environment's own way.** The first design kept the answer in `.plumbwell/local.json` (spec 5.3). No command writes a preference there yet, and a skill does not edit state by hand (decision record 0003). Until one does, the skill offers once, after `doctor` shows nothing left, and tells the agent to record the answer wherever its environment remembers a person's preferences. A later change may add the command and one line here.
- **Step ids are not listed.** The skill reads `step` to pick the service and never matches on a list, since the commands that will name the steps are not built.

## Addresses checked

Each was read on 7 December 2026. "Opened" means the page itself was fetched and its headings and buttons read; "documented" means the service's own documentation names it.

| Address | For | How checked |
|---|---|---|
| `https://github.com/signup` | A GitHub account | Documented: <https://docs.github.com/en/get-started/start-your-journey/creating-an-account-on-github>. Not opened: the page refused a fetch from this session (403), so the skill does not describe its fields |
| `https://github.com/new` | An empty repository | Documented: <https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository> ("Repository name", "Create repository") |
| `https://github.com/login/device` | GitHub sign-in by code | Documented: <https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps> (8 characters with a hyphen; 15 minutes) |
| `https://supabase.com/dashboard/sign-up` | A Supabase account | Opened: "Get started", "Continue with GitHub" |
| `https://supabase.com/dashboard/sign-in` | Supabase sign-in | Opened: "Welcome back", "Continue with GitHub" |
| `https://supabase.com/dashboard/account/tokens` | A Supabase access token | Documented: <https://supabase.com/docs/reference/cli/supabase-login>, with the variable `SUPABASE_ACCESS_TOKEN`. Not opened: it needs a sign-in |
| `https://vercel.com/signup` | A Vercel account | Opened: "Continue with GitHub" among several |
| `https://vercel.com/login` | Vercel sign-in | Opened: "Log in to Vercel", "Continue with GitHub" |

Vercel's sign-in by code has no fixed address: the tool prints one that holds the code (<https://vercel.com/docs/cli/login>, last updated 14 November 2026; `docs/research/cloud-agents.md`). The skill says so and holds none.

The Agent Skills format was read at <https://agentskills.io/specification> on 7 December 2026: `name` up to 64 characters, lower case with hyphens, the same as the folder; `description` up to 1,024 characters (ours is 518); `SKILL.md` under 500 lines; reference files one level down, by relative path.

Not checked, and so said loosely or left out of the skill: the fields of GitHub's sign-up form, whether Vercel asks a new account for a phone number or a plan, and every time given ("about a minute"). Section 15 of the specification needs rows for these addresses; the change does not edit it.

## Named in the skill but not built yet

| Named | Comes from |
|---|---|
| A command that exits 10 for an account or a sign-in, with its `step`, `url`, `verify` and `then` (the specification's example is `plumbwell setup --resume`) | `add-setup-flow`, `add-setup-github`, `add-setup-supabase`, `add-setup-vercel` |
| `doctor`'s checks of the three accounts, and its report that projects exist but sign-ins are missing | The same changes; `doctor` has only the machine and safety checks today |
| The check for a repository owned by an organisation | `add-setup-github`, `add-setup-vercel` |
| "No repository yet" in a cloud agent | `add-assessment` |
| Placing a token and checking it without reading it; `plumbwell secret set` (not named in the skill) | `add-secret-capture` |
| The skills for a key, a limit and a paused project that the last section defers to | `add-secret-capture`, `add-error-catalogue` |

Built and named: `plumbwell doctor --json`, `--only` (through a result's `verify`) and `--debug`. The skill names `plumbwell setup` nowhere: it runs whatever `then` holds.

## Not done when this was built

Both were done on 30 December 2026, with `add-skill-checks`.

- **The copy into `templates/default/.agents/skills/`.** `skills/AGENTS.md` describes no way of copying yet, `plumb-status` is not copied either, and another change was at work in `templates/default` when this was built. The way of copying belongs to one change for all skills.
- **`templates/AGENTS.md`**, for the same reason. The row for this skill in `templates/default/AGENTS.md` was read and is right ("Anything that needs an account, a key or a click").

## Run on

Linux. The skill is text. Trying it against the services' real pages needs the owner and is part of `verify-phase-1`.

## Tests deferred

- A scripted session graded on the voice rules and on "no account created for the person" (spec 12.2). It waits on `research-test-agent-runs` and `add-test-harness`.
- There is no pure logic here, so there are no unit tests. What was checked by hand: the header against the format, the length, every path and command named, and every line against "name the outcome".
