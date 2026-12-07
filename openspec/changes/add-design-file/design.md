# Design: DESIGN.md and the theme made from it

## Relies on

- `docs/conventions.md`, sections 2 (pure centre, thin edge), 3 (generated files are never edited by hand; the registry) and 4 (commands). It proposes no change to them.
- The agent contract of `add-runtime-cli`.
- Product specification, sections 7.2 and 7.5; `docs/research/frontend-design-tools.md`. The DESIGN.md format is Google's, Apache-2.0; read its current specification before building and list it in section 15 with the date.

## The contract other changes rely on

| Command | Does | Flags |
|---|---|---|
| `plumbwell design init` | Writes `DESIGN.md` from answers, then builds the theme | `--name`, `--audience`, `--tone`, `--colour` (also `--color`), `--yes`, `--json` |
| `plumbwell design build` | Writes the theme tokens from `DESIGN.md` | `--check` (changes nothing, exits 1 when stale), `--json` |

Both work in the folder they are started in, which must be the app's root.

**Files in a generated app:** `DESIGN.md` at the root. The theme lives in `src/app/globals.css` between two marker comments, `/* plumbwell:theme:start … */` and `/* plumbwell:theme:end */`; the rest of that file is the person's. The marked part is a `:root` rule and a `.dark` rule of plain custom properties and nothing else.

**Tokens `DESIGN.md` must give** (front matter, or fenced `yaml` blocks, as the format allows):

| Token | Becomes |
|---|---|
| `colors.background`, `on-background`, `surface`, `on-surface`, `primary`, `on-primary`, `secondary`, `on-secondary`, `muted`, `on-muted`, `accent`, `on-accent`, `destructive`, `border`, `ring` | shadcn's colour variables: `--background`, `--foreground`, `--card`, `--popover`, `--primary` and the rest. `--input`, the five `--chart-*` and the eight `--sidebar-*` are worked out from them |
| `colors.dark.<name>` (optional) | That colour in the dark theme, in place of the one worked out |
| `typography.heading.fontFamily`, `body.fontFamily`, `mono.fontFamily` | `--font-display`, `--font-body`, `--font-code` |
| `typography.heading.fontWeight`, `letterSpacing`; `body.fontSize`, `lineHeight` (optional: 600, 0em, 16px, 1.5) | `--heading-weight`, `--heading-tracking`, `--body-size`, `--body-leading` |
| `rounded.lg` | `--radius`; the other corner sizes are worked out from it in the stylesheet |
| `spacing.unit` | `--space-unit`, which the stylesheet gives to Tailwind as `--spacing` |

A colour is `#rgb` or `#rrggbb` in quotes, or a `{path.to.token}` reference. Sizes are `px`, `rem` or `em`; pixels are written as rem. The file `init` writes also has a `components` group (text and background pairs) for the format's own lint; `build` does not read it.

**Fonts.** A font is written as `var(--font-<name in lower case with hyphens>, "<Name>")` and then the device's own font. The template's layout loads Geist, Geist Mono, Nunito and Source Serif 4 under those variables, the last two without preloading. A font the layout does not load falls back; `DESIGN.md` says to add it to the layout first.

**Results.** `build`: `changed`, `design_file`, `stylesheet`. `init`: `written`, `design_file`, `stylesheet`, `name`, `look` (`neutral` or `chosen`), `tone` (a name from the list, or null), `colour` (the primary colour), `colour_adjusted`.

**Failure codes** (`code` in a `failed` result): `design_file_missing`, `design_file_invalid` (the sentence names the first faulty token and its line, and counts the rest), `design_theme_stale`, `design_answer_invalid`, and two this change added while building: `design_stylesheet_invalid` (no stylesheet, or no markers in it) and `design_file_exists` (answers were given, a look is already chosen, and there is no `--yes`). An option a command does not take is `unknown_option`, the frame's own code.

**When `init` replaces a file.** A `DESIGN.md` whose tokens are still the neutral look's is no one's choice, so `init` replaces it without `--yes` and keeps its name. Without this the template's own `DESIGN.md` would make every first run need `--yes`. A file with any other tokens, or one that cannot be read, is left alone without `--yes`: with answers that is `design_file_exists`; with none it is `ok` with `written: false`, so that set-up can be run again.

**Asking.** `Io` gained `ask`, set by the entry point only when there is a terminal. With a terminal and no `--yes`, `init` asks each question that has no flag, and an empty reply skips it. Without one it never asks.

**The questions** are `QUESTIONS` in `src/design/questions.ts` (`id`, `ask`, `hint`, `example`), with `QUESTIONS_INTRO` and `COLOUR_HELP`. `add-concierge` reads its wording from there. The frame's `--help` shows only a command's one-line summary, so it does not yet show the questions.

`add-design-checks` wraps `design build --check` and the format's own lint as checks. `add-app-shell` reads the tokens for the style page.

## Choices

- **Pure centre.** Parsing `DESIGN.md`, deriving a palette from one colour, deriving dark from light and rendering the token block are functions of text to text; they get the unit tests.
- **`DESIGN.md` states the light colours; dark is worked out at build.** So a changed colour reaches both themes with one edit. The page, cards and panels take fixed dark lightnesses and keep their tint; text turns pale; a grey primary turns over and a coloured one keeps its hue and is lifted until it can be read on the dark page. Every worked-out text colour is moved until it meets 4.5 to 1 against what it sits on.
- **The destructive pair.** The primitives put the destructive colour as text on a tint of itself (10% in light, 20% in dark). The neutral look's red is `#c70a14` (the stock `#e7000b` measures 4.0 to 1 there), and the dark one is worked out the same way. A unit test holds the neutral look and every named colour to 4.5 to 1 for every text pair, in both themes. The neutral quiet text is `#6b6b6b`, so that it passes on the grey panel too (the stock grey is 4.3).
- **The primary colour is also text** (links), so `init` darkens a colour too pale to read on a white page, keeping its hue, and says so in its result and in the file. A person who wants the exact colour writes it into `DESIGN.md`.
- **Tone is a short fixed list**: calm, friendly, bold, serious. Each sets the heading and body fonts, the radius, the spacing step, and the weight and letter spacing of headings. A tone in the person's own words is kept in the file's prose for the agent to read and does not change tokens.
- **A colour answer** is one of thirteen plain words (red, blue, green and so on) or a hex code, with or without the `#`.
- **The questions' wording lives with the command** as data.
- **No new runtime dependency.** Colour arithmetic (sRGB, WCAG contrast, OKLCH) is about 150 lines. There is no YAML library either: `design-file.ts` reads the plain part of YAML a design file needs (`name: value` lines nested by spaces, comments, quoted text, references) and reports anything else with its line. A YAML list or text over several lines anywhere in the tokens is therefore a fault here though the format allows it (`omitted:` is the one key that needs a list). If that proves to bite, a YAML library is the fix.
- **Only what reaches the theme is a token.** One radius and one spacing step, because shadcn and Tailwind each work the rest of their scales out from one value.
- **The theme's values are hex**, not `oklch()`, so that the stylesheet shows the same values the file states.
- **The template is the commands' own output.** `templates/default/DESIGN.md` is what `init` writes with no answers, and a unit test in `packages/plumbwell` reads it and the template's stylesheet and fails when either is out of step. That test is this repository's check that the generated part is not stale.
- **Headings follow the tokens** through one base rule in the stylesheet (`h1` to `h6`); a utility class on a heading still wins.

## Not done here

- The format's own lint (`@google/design.md`) was not run against the template's file; `add-design-checks` pins and runs it. The file was written from the format's specification as read on 7 December 2026.
- `plumbwell` is not yet a dependency of the template, so the template's README names a command a fresh copy cannot run until the change that adds it.

## Run on

Linux. Nothing differs by operating system or needs the owner's accounts.

## Tests deferred

- A picture comparison of the built theme in a browser.
