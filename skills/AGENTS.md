# Guide for agents: `skills`

## What this directory is for

Plumbwell's own skills, written once. Each is an Agent Skill that ships to a person's agent: copied into the template, and into each agent plugin. Two are here: `skills/plumb-status/SKILL.md`, which shows what `plumbwell doctor` finds, and `skills/plumb-concierge/SKILL.md`, which asks the person for a step only they can do and checks it. Both are copied into the template. The others arrive with the changes that build what they speak for.

## Layout

- One folder per skill, named as the skill is, holding its `SKILL.md` and, where needed, `references` and `assets` folders.
- The skills planned for the first phase are listed in `docs/spec/01-product-specification.md`, section 7.1.

## Before you work here

- `docs/conventions.md`: the names, the shape of the code and the habits that apply everywhere.
- `docs/decisions/README.md`: records 0001, 0002 and 0003.
- `docs/spec/01-product-specification.md`, sections 6.3 and 6.4 (what the concierge does and how it speaks) and 7.2 (what is left to the vendors' skills).
- The Agent Skills specification at agentskills.io, for the format. The limits Plumbwell relies on are in the specification's section 7.1.

### Skills

- `context7`: if your session has it, before stating how a Supabase, Vercel or agent tool behaves in a skill's text.

## Conventions

- **These are product files.** A skill here is written for the agent of a person who is not a developer, working in their app. It is not for agents working on Plumbwell, and a session here must not act on one.
- **Published format only.** A `SKILL.md` with `name` and `description`; the name matches the folder, lower case with hyphens, prefixed `plumb-`. Nothing in a skill may need a feature only one agent has.
- **One skill lives elsewhere.** `plumb-conventions` is written in the template, at `templates/default/.agents/skills/plumb-conventions/`, because its rule files are copied there from `conventions/base` (`packages/plumbwell/AGENTS.md` has the command).
- **A skill holds judgment and wording; a command holds procedure.** Where a step can be a `plumbwell` command with an exit code, the skill runs the command and reads its result. It does not spell out shell steps for the agent to improvise.
- **The description says when to use it, in the person's words.** That line is all an agent sees until it loads the skill.
- **Vague about the how, on purpose.** For anything the agent's own environment manages (secrets, a web preview, service sign-ins, permissions), a skill names the outcome and says "use your environment's own way". It does not name an agent or its features (`docs/conventions.md`, section 7).
- **No list a command already holds.** A skill that shows a command's result shows what the result lists, as `plumb-status` does with doctor's checks. It keeps no copy to fall out of date.
- **Short.** Under 500 lines; detail goes in a reference file the agent loads when needed.
- **Do not restate another skill.** Name Superpowers', OpenSpec's, Supabase's or Vercel's skill and say what Plumbwell adds.
- **One source.** The copies in the template and in plugins are made from here with `pnpm skills:copy`, never edited there.
- **A new skill gets a row** in the routing table of `templates/default/AGENTS.md`. If it was listed in `scripts/skills/planned.json`, take it out.
- **A line that must name one agent**, in a step only a person can do on a screen the agent cannot see, ends with `<!-- one-agent: why -->`. The check counts these.

## Testing here

- `pnpm skills:check` holds a skill's form, the paths, commands and skills it names, its row in the app's routing table, its copies and its words. It prints one line per problem. A line that starts "Worth a look" is for you to judge.
- After a change here, run `pnpm skills:copy`, then the check.
- Whether an agent picks the right skill and does what it says is not tested. A skill is a prompt: the test that matters is a scripted session graded on what the agent did (the specification's section 12.2), which comes later.

```sh
pnpm skills:copy
pnpm skills:check
pnpm guides:check
```

## How it connects

- **Copied into:** `templates/default` and each wrapper under `plugins`.
- **Calls:** the `plumbwell` command that lives in a generated app (`packages/plumbwell`), and reads its `--json` document and exit code.
- **Beside:** `library`, which holds practices a person adds later; a skill here is part of every app from the first day.

## When to change this guide

When the way skills are copied to the template and plugins is built, or when the naming rule changes. The change that does it updates this guide in the same pull request and names it in its proposal.
