# Conventions

How Plumbwell is built: the names, the shape of the code and the habits that keep a repository built by many agent sessions in good order. Every directory guide sends its reader here. A rule that applies to one directory only lives in that directory's guide; a rule here applies everywhere.

The reasons behind the larger choices are in the decision records, [`docs/decisions/`](decisions/README.md). A convention is changed through an OpenSpec change, never by editing this file alone.

These are the conventions for building Plumbwell. The conventions a generated app carries are a product file under `templates` (product specification, section 7.6); many are the same, on purpose.

## 1. Names

| Thing | Rule | Example |
|---|---|---|
| File and folder | Lower case, words joined by hyphens | `human-action.ts` |
| Test file | Beside or under `test`, named for what it tests | `cli.test.ts` |
| Function and variable | camelCase; a function is a verb, a boolean reads as a question | `runSetup`, `isLinked` |
| Type and interface | PascalCase, a noun, no `I` prefix | `DoctorResult` |
| Constant known at build time | UPPER_SNAKE_CASE | `EXIT_HUMAN_ACTION` |
| Command and flag | Lower case with hyphens; a command is a verb or a plain noun | `secret set`, `--json` |
| Key in JSON a command prints | snake_case | `human_action_required` |
| Setting (environment variable) | UPPER_SNAKE_CASE. A secret's name ends `_KEY`, `_SECRET`, `_TOKEN` or `_PASSWORD`, so that code can recognise a secret by its name | `SUPABASE_SECRET_KEY` |
| Skill | Lower case with hyphens, prefixed `plumb-`, same as its folder | `plumb-concierge` |
| Library entry | Named for the practice, not the tool | `database-backups` |
| OpenSpec change | Starts with a verb, says what it does | `add-doctor` |
| Capability | A noun for a durable area of behaviour | `provisioning` |
| Requirement | `FR-` then its group then three digits; never reused | `FR-CONC-002` |
| Decision record | Four digits and a short title | `0001-published-protocols-only.md` |

Name a thing for what it is to the person using it, not for how it is made. Do not abbreviate unless the short form is the common one (`id`, `url`, `env`).

## 2. Shape of the code

- **Pure centre, thin edge.** Logic that decides something takes plain values and returns plain values. Reading files, running programs, reaching the network and printing happen in a thin layer around it. The centre is what gets unit tests.
- **Input and output are parameters.** A function is handed what it reads from and writes to. Nothing deep in the code reaches for `process.argv`, `process.env`, `console` or the clock.
- **One module makes network requests, one runs other programs**, in each package. Everything else asks them. That is where time limits, retries and the hiding of secrets live, once.
- **Expected failures are values, not exceptions.** "Not signed in" and "project paused" are results a caller must handle. An exception means a bug.
- **Fail closed.** When something cannot be known, say "not known" and stop short. Never assume the good case.
- **Check values at the boundary.** Anything from a file, a program's output, the network or a person is checked for shape once, where it enters, and trusted after that.
- **Named exports only.** A module that enforces rules says so in a comment at its top, as `scripts/guides/rules.mjs` does.
- **A comment says why**, or what would break. It never repeats the code.
- **TypeScript is strict**, with no `any` and no non-null `!`. ESM throughout; Node's own modules before a library.

## 3. Shape of the system

- **Dependencies point one way.** A package's guide lists what it may import and what must never import it. Nothing under `packages` imports from `templates`, `skills`, `library` or `plugins`; those are data it copies.
- **One source for anything copied.** A file that ships to more than one place is written once and copied by a command. The copies are never edited, and a check compares them.
- **Generated files are never edited by hand.** They are regenerated, committed, and a check fails when they are stale.
- **Where later work must plug in, there is a registry**: one file, one line per entry. Adding a check to `doctor` or a row to the error catalogue touches that file and nothing else.
- **A skill holds judgment and wording; a command holds procedure.** If a step can be a command with an exit code, it is one ([decision 0003](decisions/0003-skills-hold-judgment-commands-hold-procedure.md)).
- **State that can be checked is not stored** ([decision 0004](decisions/0004-derive-state-do-not-store-it.md)).
- **Published protocols only** in anything that ships ([decision 0001](decisions/0001-published-protocols-only.md)).

## 4. Commands

Every command Plumbwell ships follows one contract (product specification, section 5.2).

- It works with no terminal to prompt in. If it needs an answer it cannot get, it exits saying so; it never waits.
- `--json` prints one JSON object on standard output; progress for people goes to standard error.
- Exit 0 means what it promised is true. Exit 1 means it failed. Exit 10 means a person must do something, and the output says what.
- It can be run again safely. Each step first checks whether it is already done.
- A command that changes something outside the machine prints its plan and changes nothing without `--yes`.
- No command deletes a cloud project or drops data.
- A message to a person is one plain sentence about what happened and the one thing to do next.

## 5. Outside services

- **Behind an interface.** Code that calls Supabase, Vercel or any other service does it through one module with a small interface, so the service can be stood in for in a test and replaced later.
- **A missing key is "not configured"**, said plainly. It is never a crash and never invented data.
- **A fact about a service is checked and dated.** A flag, a setting name or an address is checked against current documentation before it is relied on, and listed in the product specification's section 15 with the date.
- **Versions are exact.** No ranges in any `package.json`; tools the commands call are pinned too. Continuous integration actions are pinned to a commit.

## 6. Secrets

- Never in the repository, a test, a fixture, a log, a message or a commit.
- A secret is recognised by its setting's name (section 1), and everything that prints passes through one function that hides them.
- A test that needs a key-shaped value builds it from parts at run time.

## 7. Writing

- Plain English, conclusion first. Short sentences. No jargon without a few words of explanation the first time.
- One rule has one home. Other documents point to it.
- **Name the outcome, not one agent's feature.** Text that ships to a person's agent says what is wanted and tells the agent to use its environment's own way: where it keeps secrets, how it shows a web preview, how it signs in to a service. It never names one agent's button, file or command for these. The vagueness is deliberate: each agent then uses its native feature, and the sentence is true in all of them (decision record 0011).
- A document says what is, not what was. History is in Git and in `docs/build/decisions.md`.
- A commit message says what changed and why, in a sentence a person outside the session can follow. One OpenSpec change is one pull request.

## 8. Recording decisions

| What was decided | Where it is recorded |
|---|---|
| A choice that is costly to reverse, or that shapes how everything after it is built | A decision record in `docs/decisions/` |
| An answer to an open question, or a ruling during the build | A row in `docs/build/decisions.md` |
| How one directory does something | That directory's guide |
| How everything does something | This file |
