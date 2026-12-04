# Design: The concierge

## Relies on

- `docs/conventions.md`, sections 3 (a skill holds judgment and wording; one source for anything copied) and 7 (name the outcome). It proposes no change to them.
- Decision records 0001, 0003 and 0011.
- Product specification, sections 5.2, 6.3, 6.4, 7.1, 7.2 and 11.1; `skills/AGENTS.md`.

## The contract other changes rely on

**Skill:** `plumb-concierge`, written in `skills/plumb-concierge/`, copied to `.agents/skills/plumb-concierge/` in a generated app.

**Files:** `SKILL.md` (under 500 lines; aim for under 120) and `references/voice.md` (the voice rules with a good and a poor example of each).

**Description line** (all an agent sees before loading): use it whenever a step needs the person: an account, a sign-in, a key, a click on a service's page, or when a `plumbwell` command says a person must do something.

**How it reads a payload** (the agent contract, `add-runtime-cli`):

| Key | What the concierge does with it |
|---|---|
| `say` | The body of the message, as written |
| `url` | Given in full, on its own line |
| `step` | Not shown; used to choose what the person will see and how long it takes |
| `verify` | Run after the person replies, before anything else |
| `then` | Run when `verify` passes |

A command that needs a person therefore owns its wording. The skill adds only the parts of the voice a payload does not carry: what to reply, and holding the next step back until this one is checked.

**Order of accounts:** GitHub, then Supabase, then Vercel, each offered "continue with GitHub" (spec 4.1, FR-CONC-001).

**Later changes add sections, not skills:** `add-secret-capture` (keys), `add-error-catalogue` (limits and recovery) and `add-library-foundation` (connecting a service) each add a short section or reference file here.

## Choices

- **The skill does not hold links.** They live in the commands, so one release mends a broken one (spec 5.2, 10).
- **"Done" is never believed.** The check is cheap and the cost of going on from a false "done" is a confusing failure three steps later.
- **The bundle offer is remembered** in the person's stated preferences (`.plumbwell/local.json`, spec 5.3), so it is made once in each environment.

## Run on

Linux. The skill is text. Trying it against the services' real pages needs the owner and is part of `verify-phase-1`.

## Tests deferred

- A scripted session graded on the voice rules and on "no account created for the person" (spec 12.2). It waits on `research-test-agent-runs` and `add-test-harness`.
- There is no pure logic here, so there are no unit tests.
