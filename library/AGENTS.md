# Guide for agents: `library`

## What this directory is for

The Plumbwell library: DevOps and best practices a growing app eventually needs, one entry per practice. It is not a component library. Entries are not part of a new app; a person adds one when they need it. Nothing is here yet.

## Layout

- One folder per entry, named for the practice. An entry is an Agent Skill: a `SKILL.md`, a `references` folder with the plain-language explanation, and an `assets` folder with any files the entry adds to an app.
- What an entry is, and the first candidates, are in `docs/spec/01-product-specification.md`, section 7.5.

## Before you work here

- `docs/conventions.md`: the names, the shape of the code and the habits that apply everywhere.
- `docs/decisions/README.md`: records 0001 and 0006.
- `docs/spec/01-product-specification.md`, section 7.5, and section 6.4 for how anything a person reads is worded.
- `docs/build/open-questions.md`, rows D15 and D16: how an entry is fetched, and which come first.

### Skills

- `context7`: if your session has it, before describing how an outside service or tool is set up.
- `vercel:deployments-cicd`: if your session has it, before writing an entry about deploys or continuous integration.
- `supabase:supabase`: if your session has it, before writing an entry that touches the database, backups or branching.

## Conventions

- **An entry is one practice**, small enough to add in one OpenSpec change in the person's app. If it needs two changes, it is two entries.
- **The description is the person's problem, in their words**: "my app went down and I didn't know", not "observability".
- **The body tells the agent how to apply it to a Plumbwell app as an OpenSpec change**: what to propose, what to add, how to check it worked, how to undo it.
- **It teaches.** The reference file explains what the practice is, why it matters and what it costs, in a few plain paragraphs the agent can draw on. A person should finish knowing something they did not.
- **It says what it costs.** Any entry that needs a paid plan or a new account says so first, with the address of the current pricing page, never a figure from memory.
- **It assumes the skeleton and nothing more.** An entry that needs another entry names it.
- **Published format only**, as in the guide for `skills`.

## Testing here

- `pnpm skills:check` reads every entry here as it reads a skill: its form, the paths, commands and skills it names, and its words. There is none yet. Nothing else is tested yet. When entries exist, each is applied by hand to a fresh app before it is accepted.

```sh
pnpm skills:check
pnpm guides:check
```

## How it connects

- **Used by:** the agent in a generated app, which the app's own guide tells where to look.
- **Beside:** `skills` (what every app has from the first day) and `templates` (the app itself).
- **Suggested by:** the `plumbwell doctor` command, when it sees a need (not built yet).

## When to change this guide

When the first entry is added, when entries gain areas or an index, or when how an entry is fetched is decided. The change that does it updates this guide in the same pull request and names it in its proposal.
