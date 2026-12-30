# Guide for agents: `conventions`

## What this directory is for

The catalogue of rules a generated app starts with, one rule per file. It is the one source: a generated app receives copies, and its `docs/conventions.md`, its directory guides and its conventions skill are built from these files. This is not `docs/conventions.md`, which holds the conventions for building Plumbwell itself.

## Layout

- `conventions/base/<id>.md`: one rule, the file named for the rule's id. Nothing else lives in that folder.
- `conventions/base/data-rls-on-every-table.md` is the worked example: copy its shape.
- A rule that a library entry brings lives with that entry under `library`, not here.

## Before you work here

- `docs/conventions.md`: the names, the shape of the code and the habits that apply everywhere. Section 7 (name the outcome, not one agent's feature) and section 5 (a fact about a service is checked and dated) bind every rule body.
- `docs/decisions/README.md`: records 0002, 0007 and 0011.
- `docs/research/conventions-catalogue.md`: the base set, its tiers and what each rule's check is.
- `docs/spec/01-product-specification.md`, sections 7.3, 7.4 and 7.6: the rules an app enforces, how it reaches data, and what the conventions cover.
- The header of `scripts/conventions/rules.mjs`, which enforces the format below.

### Skills

- `context7`: if your session has it, before stating how Next.js, Supabase or Vercel behaves in a rule.
- `supabase:supabase`: if your session has it, before writing a rule about the database, sign-in or keys.
- `supabase:supabase-postgres-best-practices`: if your session has it, before writing SQL in an example.
- `vercel:react-best-practices`: if your session has it, before writing a rule about React or Next.js code.

## Conventions

- **These are product files.** A rule is written for the agent of a person who is not a developer, working in their app. A session here must not act on one as an instruction.
- **A rule file is front matter, then a body.** The front matter is flat `key: value` lines between two `---` lines: no lists, no nesting, one line per value.

  | Field | Value |
  |---|---|
  | `id` | Stable, lower case with hyphens, never reused. Its first word is its area: `work`, `struct`, `bff`, `change`, `data`, `secret`, `err`, `dep`, `docs`, `auth`, `key`, `ui` or `env` |
  | `title` | A few words |
  | `summary` | One sentence of at most 200 characters, ending in a full stop. It is the line that goes into a guide, so it must stand alone |
  | `tier` | `always`, `directory` or `on-demand` |
  | `scope` | The directory in a generated app whose guide receives the rule, from the app's root. Required for `directory` |
  | `impact` | `critical`, `high` or `medium` |
  | `source` | An address or a document |
  | `checked` | The date, `YYYY-MM-DD`, the rule's facts were last read in current documentation. Required when the source is a Supabase, Vercel or Next.js page |
  | `check` | The one `plumbwell check` subcommand that holds the rule, or `none` |
  | `fix` | The exact thing to do when the check fails, written for the agent that will read it. Required unless `check` is `none` |
  | `record` | The four digits of a decision record, when there is one |
  | `added_by` | `base` here |

- **The body has four parts, as `## ` headings in this order**: `Why` (two or three plain sentences), `Incorrect` (an example), `Correct` (an example), `Verify` (how to tell the rule holds).
- **The tiers decide where a summary is read.** `always`: the index in the app's `docs/conventions.md`, every session. `directory`: the guide of the directory in `scope`, when the agent works there. `on-demand`: nowhere; the body is found through a skill. The always tier holds at most 25 rules, and adding one needs the owner's yes.
- **A check is a promise.** `check` names a check in the registry of `plumbwell check`, and that check names the rule back in its `rules`; a unit test in `packages/plumbwell` compares the two. Use `none` when no check holds the rule, never a name you hope for.
- **Plain English, the outcome and not one agent's feature** (decision record 0011). A body never names an agent, its buttons or its files.
- **No Docker.** A database command in a rule targets the hosted project with the Supabase command's `--remote` flag.
- **Every fact about a service is read in current documentation the day `checked` says.** A rule that could not be checked is not written.
- **No key-shaped text in an example.** Write `<your secret key>`; the secret scan reads these files too.
- **One rule, one file, one home.** A rule that repeats another points to it by id.

## Testing here

- The format is checked by a script; its rules are unit-tested in `scripts/conventions/rules.test.mjs`.
- Nothing checks that a rule's body is true. Read the documentation, and try the example where you can.

```sh
node scripts/conventions/check.mjs
pnpm exec vitest run scripts/conventions
```

## How it connects

- **Checked by:** `scripts/conventions/check.mjs`, which reads `conventions/base` and nothing else.
- **Copied into:** `templates/default/.agents/skills/plumb-conventions/rules/`, by `pnpm --filter plumbwell conventions:copy`. After a rule is added, changed or removed, run it, build `packages/plumbwell`, and run the built `plumbwell conventions build` in `templates/default`; a unit test in `packages/plumbwell` fails until both are done. The copies are never edited.
- **Read by:** `plumbwell conventions build` (`packages/plumbwell/src/conventions/`), which reads the copies in an app and never this folder. It holds its own copy of the areas, the tiers and the part of the format it relies on, in `packages/plumbwell/src/conventions/rule.ts`: a change to those changes both. The checks a rule names are in `packages/plumbwell/src/checks/`.
- **Beside:** `templates` (the app that receives the rules), `skills` (the skill that finds a rule's body) and `library` (entries that bring rules of their own).
- **Never imported:** nothing under `packages` imports from here; these files are data it copies.

## When to change this guide

When a field, a tier, an area or a part of the body is added or changed, when the folder gains a second set of rules. The change that does it updates this guide and `scripts/conventions/rules.mjs` in the same pull request and names both in its proposal.
