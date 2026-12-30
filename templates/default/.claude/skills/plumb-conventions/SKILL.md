---
name: plumb-conventions
description: Use when you need the full text of one of this app's rules - a rule id such as `data-rls-on-every-table` appears in a guide, in `docs/conventions.md` or in a failed check, or you are about to work in an area (the database, sign-in, keys, secrets, screens, where code goes) and want the rules for it with examples. Also use when the person makes a decision that should hold from now on ("always do it this way", "never do that again") and it needs to become a rule of this app.
---

# This app's rules

Every rule this app follows is one file with a stable id. A short line for each rule is already in front of you: the rules for every session are in `docs/conventions.md`, and a directory's own rules are in the "Conventions" section of the `AGENTS.md` in that directory. This skill is for the rest of a rule: why it exists, an example of doing it wrong, an example of doing it right, and how to tell it holds.

## Find a rule

- **By id.** Read `.agents/skills/plumb-conventions/references/<id>.md`. A failed check names the id of the rule it holds.
- **By area.** An id starts with its area, so list the `references` folder and read the files whose names start with it:

  | Starts with | Area |
  |---|---|
  | `work-` | How work is done: changes, commits, checks, decisions |
  | `struct-` | Where code goes |
  | `bff-` | What the browser may reach and what stays on the server |
  | `change-` | Writing data: validation, ownership, server actions, route handlers |
  | `data-` | The database: migrations, Row Level Security, policies, names, types |
  | `secret-` | Secrets and public settings |
  | `err-` | Errors and what a person sees |
  | `dep-` | Dependencies |
  | `docs-` | Reading documentation before relying on it |
  | `auth-` | Sign-in and sessions |
  | `key-` | Supabase keys |
  | `ui-` | Screens, primitives and theme tokens |
  | `env-` | Local, preview and production |

Read the whole file before you write code in that area. Follow the "Correct" example, and finish by doing what "Verify" says.

A rule and the person's request may pull apart. Do not break the rule quietly: tell the person which rule stands in the way and why, in plain words, and let them decide.

## Where the rules come from

| Path | Holds | Who changes it |
|---|---|---|
| `.agents/skills/plumb-conventions/rules/` | The rules the app arrived with, one file each | Plumbwell. Never edit these |
| `conventions/` | Rules this app added itself, one file each | You, when the person decides something that should hold from now on |
| `docs/conventions.md`, the section between the `plumbwell:conventions` marks in each `AGENTS.md`, and `.agents/skills/plumb-conventions/references/` | What is built from the rule files | The command below. Never edit these |

## Add a rule of this app's own

Do this only for something the person has decided, and only when no rule already says it.

1. Write `conventions/<id>.md`. The id is lower case with hyphens, starts with one of the areas above, and is not used by any other rule. Copy the shape of a file in the `rules` folder: the fields between two `---` lines, then the four parts `## Why`, `## Incorrect`, `## Correct` and `## Verify`.
2. Fill in the fields: `id`, `title`, `summary` (one sentence of at most 200 characters, ending in a full stop, that stands alone), `tier`, `scope`, `check: none` and `added_by: app`.
3. Choose the tier with care. `directory` puts the summary in the guide of the directory named in `scope`, and is right for most rules. `on-demand` puts it nowhere; the rule is found through this skill. `always` puts it in front of every session; that tier holds at most 25 rules, so add to it only when the person asks for that.
4. Run `plumbwell conventions build`, the way the app runs its own tools. It writes the built files. If it fails, its message says the one thing to correct; correct it and run the command again.

To change or remove a rule of the app's own, edit or delete its file in `conventions/` and run the same command.

## Check that the built files are current

`plumbwell conventions build --check` writes nothing. It fails when a built file is not what the rule files give, when the always tier holds more than 25 rules, when the root guide is 200 lines or longer, or when a directory's guide is 150 lines or longer. With `--json` either command prints one document: `status`, and on failure a `code` and a list of `problems`, each with the file and the thing to do.
