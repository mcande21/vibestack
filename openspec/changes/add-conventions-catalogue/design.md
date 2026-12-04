# Design: The catalogue of rules

## Relies on

- `docs/conventions.md`, sections 1 (names), 2 (pure centre, thin edge), 3 (one source for anything copied; generated files) and 5 (a fact about a service is checked and dated). It proposes no change to them.
- Decision records 0002, 0005 and 0007.
- `docs/research/conventions-catalogue.md`: the format, the tiers, the budgets and the base set, accepted by the owner on 4 December 2026.

## The contract other changes rely on

**Where.** `conventions/base/<id>.md`, one file per rule, the file named for the rule's id. A rule a library entry brings lives with that entry, not here.

**A rule file.** YAML front matter, then a Markdown body.

| Field | Value |
|---|---|
| `id` | Stable, lower case with hyphens; the prefix is the area: `work-`, `struct-`, `bff-`, `change-`, `data-`, `secret-`, `err-`, `dep-`, `docs-`, `auth-`, `key-`, `ui-`, `env-` |
| `title` | A few words |
| `summary` | One sentence; this is the line that goes into a guide |
| `tier` | `always`, `directory` or `on-demand` |
| `scope` | A path in a generated app whose guide receives the rule; required for `directory` |
| `impact` | `critical`, `high` or `medium` |
| `source` | An address or a document |
| `checked` | A date, `YYYY-MM-DD`; required when the source is a service's page |
| `check` | The `plumbwell check` subcommand that holds it, or `none` |
| `fix` | The exact thing to do; required unless `check` is `none` |
| `record` | The number of a decision record, optional |
| `added_by` | `base` here; elsewhere the name of a library entry |

**Body.** Four parts in this order: why (two or three plain sentences), an incorrect example, a correct one, how to verify.

**Validation.** `pnpm conventions:check`, part of `pnpm check`: `scripts/conventions/rules.mjs` holds the rules as pure functions and `scripts/conventions/check.mjs` reads the files, in the shape of `scripts/guides`. One line per problem, exit 1 if there is any.

## Choices

- **Front matter is read by a small parser of our own** (flat `key: value` lines only), not a library. The format has no lists and no nesting, and a script in this repository takes no new dependency (`scripts/AGENTS.md`).
- **The `check` field names a subcommand that does not exist yet.** `add-checks` builds them and adds a check that every name here is a real subcommand. Until then the name is a promise recorded in one place.
- **The rules are written for the person's agent**, in the template's voice, and never name one agent's feature (decision record 0011).

## Run on

Linux. Nothing here differs by operating system or needs the owner's accounts.

## Tests deferred

- None. The validation is pure logic and is unit-tested.
