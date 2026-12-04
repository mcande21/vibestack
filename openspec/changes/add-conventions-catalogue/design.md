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
| `summary` | One sentence of at most 200 characters, ending in a full stop; this is the line that goes into a guide |
| `tier` | `always`, `directory` or `on-demand` |
| `scope` | A directory in a generated app, from its root with no `/` at either end, whose guide receives the rule; required for `directory` |
| `impact` | `critical`, `high` or `medium` |
| `source` | An address or a document |
| `checked` | A date, `YYYY-MM-DD`; required when the source is a service's page |
| `check` | The one `plumbwell check` subcommand that holds it (one lower-case word, hyphens allowed), or `none` |
| `fix` | The exact thing to do; required unless `check` is `none` |
| `record` | The number of a decision record, optional |
| `added_by` | `base` here; elsewhere the name of a library entry |

**Body.** Four parts, each a `## ` heading, in this order and with no other: `Why` (two or three plain sentences), `Incorrect` (an example), `Correct` (an example), `Verify` (how to tell the rule holds). Fixed headings are what lets the validation, and later the build, find the parts.

**The folder.** `conventions/base` holds rule files and nothing else; any other file there is a problem, since the build copies the folder whole. A field that is not in the table is a problem too.

**Validation.** `node scripts/conventions/check.mjs`, to become `pnpm conventions:check` and part of `pnpm check`: `scripts/conventions/rules.mjs` holds the rules as pure functions and `scripts/conventions/check.mjs` reads the files, in the shape of `scripts/guides`. One line per problem, exit 1 if there is any.

## Choices

- **Front matter is read by a small parser of our own** (flat `key: value` lines only), not a library. The format has no lists and no nesting, and a script in this repository takes no new dependency (`scripts/AGENTS.md`).
- **A `check` is one of the six subcommands `add-checks` proposes** (`secrets`, `boundary`, `access-rules`, `imports`, `changes`, `generated`), or `none`. Thirty-seven of the 47 rules say `none`: the research's "check" column also counts lint rules, searches, `doctor` and the performance advisors, and none of those is a `plumbwell check` subcommand today. Ten rules name a subcommand: `work-change-first` (`changes`); `struct-by-feature` and `key-secret-one-module` (`imports`); `bff-browser-never-reaches-data` (`boundary`); `secret-never-in-code` and `secret-public-prefix` (`secrets`); `data-rls-on-every-table`, `data-policy-never-true`, `data-views-and-functions` and `data-advisors-clean` (`access-rules`). When `add-checks` or `add-design-checks` adds a subcommand that holds one of the others, that change sets the rule's `check` and `fix`.
- **No advisor numbers in a rule.** The research names Supabase's advisors by number; only one number was confirmed in current documentation, so the bodies say "the security advisors" or "the performance advisors" and give the command.
- **`checked` is set on every rule whose facts were read on that day**, not only where the source is a service's page. A rule whose source is a decision, a book or a general practice has no date.
- **The `check` field names a subcommand that does not exist yet.** `add-checks` builds them and adds a check that every name here is a real subcommand. Until then the name is a promise recorded in one place.
- **The rules are written for the person's agent**, in the template's voice, and never name one agent's feature (decision record 0011).

## Found while building

- **Two areas of the product specification's section 7.6 have no rule of their own in the accepted base set**: outside services ("each behind one small interface; a missing key means not configured") and testing ("what is tested now and what is deferred"). Names is covered only for the database (`data-names`) and settings (`secret-public-prefix`). The base set was accepted as 47 rules and the always tier as 23, so none was added here. The owner decides whether to add rules (the always tier has room for two more) or to hold these areas in the template's guides.
- **Sources that are not a service's page were cited from memory of where they live**, not opened in this session: the trunk-based development site, Nygard's article on decision records, Feature-Sliced Design, Fowler's Parallel Change, the Twelve-Factor App, OWASP's error-handling cheat sheet and the Superpowers repository. Their rules carry no `checked` date.
- **Helpers in the examples are stand-ins** for what the template will name: `requirePerson`, `createAdminClient`, `@/lib/supabase/server`, `@/lib/env`. `add-template-app` and `add-auth-and-starter-schema` should either use these names or change the examples.
- **`auth-no-cached-signed-in` names no Next.js caching switch.** Supabase's page says to render signed-in pages for each request; which setting does that depends on how the installed Next.js caches, so the rule states the outcome and sends the agent to the installed guide.

## Run on

Linux. Nothing here differs by operating system or needs the owner's accounts.

## Tests deferred

- None. The validation is pure logic and is unit-tested.
