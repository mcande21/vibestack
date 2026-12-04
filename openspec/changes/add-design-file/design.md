# Design: DESIGN.md and the theme made from it

## Relies on

- `docs/conventions.md`, sections 2 (pure centre, thin edge), 3 (generated files are never edited by hand; the registry) and 4 (commands). It proposes no change to them.
- The agent contract of `add-runtime-cli`.
- Product specification, sections 7.2 and 7.5; `docs/research/frontend-design-tools.md`. The DESIGN.md format is Google's, Apache-2.0; read its current specification before building and list it in section 15 with the date.

## The contract other changes rely on

| Command | Does | Flags |
|---|---|---|
| `plumbwell design init` | Writes `DESIGN.md` from answers, then builds the theme | `--name`, `--audience`, `--tone`, `--colour`, `--yes`, `--json` |
| `plumbwell design build` | Writes the theme tokens from `DESIGN.md` | `--check` (changes nothing, exits 1 when stale), `--json` |

**Files in a generated app:** `DESIGN.md` at the root. The theme lives in the app's global stylesheet between two marker comments; the rest of that file is the person's.

**Failure codes** (`code` in a `failed` result): `design_file_missing`, `design_file_invalid`, `design_theme_stale`, `design_answer_invalid`.

`add-design-checks` wraps `design build --check` and the format's own lint as checks. `add-app-shell` reads the tokens for the style page.

## Choices

- **Pure centre.** Parsing `DESIGN.md`, deriving a palette from one colour, deriving dark from light and rendering the token block are functions of text to text; they get the unit tests.
- **Tone is a short fixed list** (for example calm, friendly, bold, serious), each mapped to a type pair, a radius and a spacing scale. A free-text tone is kept in the file's prose for the agent to read and does not change tokens.
- **The questions' wording lives with the command** as data, so the concierge and `--help` say the same thing.
- **No new runtime dependency** unless colour arithmetic proves to need one; say why in this file if so.

## Run on

Linux. Nothing differs by operating system or needs the owner's accounts.

## Tests deferred

- A picture comparison of the built theme in a browser.
