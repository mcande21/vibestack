# Front-end design tools others have built: what we could use

Written 4 December 2026. Each repository below was cloned and read on that date; star counts and popularity were not checked. This is research for the owner; nothing here is decided.

## Conclusion

There is a crowded field of "stop the agent's interface looking machine-made" tools, and the good ones are open source and published as Agent Skills, so they fit decision record 0001. **We should not write our own design guidance or our own slop checks.** We should pin one tool that can check, adopt one file format for the app's look, and keep our own part small: the stack's rules (tokens, primitives, where components live).

No tool does everything, and two of them should not be installed together: each wants to set the overall direction.

## What was found

| Tool | Licence | What it is | Fit for a generated app |
|---|---|---|---|
| **Impeccable** (`pbakaus/impeccable`) | Apache-2.0 | One skill with 24 commands (critique, audit, polish, harden, onboard and more), plus a detector of 62 fixed rules that needs no model and no key. The detector runs as a command (`npx impeccable detect`, with JSON output and exit codes), in continuous integration, and as an agent hook after each edit. Writes `PRODUCT.md` and `DESIGN.md`. Supports about twenty agents | **Best fit.** It is strongest on interfaces that already exist, which is every screen after the first day, and its detector is exactly the kind of check our hooks run. Limits: on JSX and TSX files only the pattern rules run; contrast and size rules need a rendered page and a browser. It fetches a catalogue and has telemetry that defaults to on. Its installer's first step is `login`; what that requires was not checked |
| **Hallmark** (`nutlope/hallmark`, Together AI) | MIT | One skill for building a new page that does not look generated. Fifty themes, real licensed photographs, and a lint (`sloplint`) that renders the page in a browser at eight widths. Reads a `design.md` at the root as a locked system. Redesigns or audits only when named | **Good for the landing page, heavy for the rest.** It is built around websites and new pages, produces self-contained HTML and CSS by default, weighs 7 MB, and its lint needs a browser. A strong optional entry for "make my public page look good" |
| **Taste Skill** (`Leonxlnx/taste-skill`) | MIT | One skill aimed at company websites: one design system, plain copy, real photographs | Same niche as Hallmark; marketing pages, not app screens |
| **Anthropic's `frontend-design`** (`anthropics/skills`) | See repository | A short skill (71 lines) that gives a design process and steers away from the common defaults | The light baseline. No checks |
| **Vercel's `web-design-guidelines`** (`vercel-labs/agent-skills`) | See repository | A review skill: reads files against Vercel's Web Interface Guidelines, pinned to a commit, and reports by file and line | A review step before shipping, about accessibility and behaviour more than looks. Vercel also publishes `composition-patterns` for React components |
| **DESIGN.md** (`google-labs-code/design.md`) | Apache-2.0 | A file format, not a skill: design tokens as YAML plus prose that says why. A command lints it (broken references, contrast) and compares two versions, returning JSON | **Adopt the format.** It is the design brief we were about to invent. Hallmark and Impeccable both already read a `DESIGN.md` |
| **shadcn's MCP server and skills** | Not read | Part of the shadcn command: lets an agent search the registry and add components | Found by search only; to check against shadcn's documentation before relying on it |

## Recommendation

1. **The app's look lives in `DESIGN.md`**, in Google's format, written during set-up from a few plain questions, and linted as one of our checks. The theme tokens in the stylesheet are generated from it, so there is one source.
2. **Impeccable is the design tool in the skeleton**, pinned in the lock file like Superpowers. Its detector becomes one of the `plumbwell check` subcommands, so a failure blocks with a fix message like every other check. Before deciding: read what `login` does, turn telemetry off or tell the person plainly, and try the detector on Tailwind and shadcn code.
3. **Vercel's `web-design-guidelines`** joins the vendor skills as the review before a deploy.
4. **Hallmark is a library entry** for the public landing page, not part of the base set.
5. **Our `plumb-ui` skill shrinks** to what only we know: use the tokens, use the primitives, where a component goes, and which of the above to use when.

## Open points

- Does Impeccable's detector give useful results on Tailwind class names, or mostly on plain CSS?
- Rendered checks (contrast, layout on a phone) need a browser. That conflicts with "testing is light" and with cloud agents that have none. A library entry, or run only where a browser exists.
- A third-party skill is code and instructions we did not write. Each is pinned to a commit and read before the pin moves.

## Trial of Impeccable's detector, 4 December 2026

Run on a fresh Next.js app with shadcn/ui and Tailwind, with version 4.13.1 of the `impeccable` package, telemetry off. Two pages were written: one with about twelve planted faults of the usual kind (a purple gradient, gradient text, an eyebrow chip, three identical cards with a side stripe, a card in a card, grey text on colour, 11-pixel text, a skipped heading level, a bounce), and one plain account form using only theme tokens.

| Scan | Time | Faulty page | Plain page |
|---|---|---|---|
| Source files (`detect src/`) | 1 second | 4 findings from 3 rules: the purple palette, gradient text, the bounce | None |
| Rendered page (`detect http://localhost…`) | 3 seconds a page | 29 findings from 12 rules: all of the above plus the eyebrow chip, the side stripe, the nested cards, grey on colour, low contrast with the measured ratio, tiny text, the skipped heading, a word left alone on a line | None; exit code 0 |

What this shows:

- **It understands Tailwind and shadcn code**, but on source alone it sees about a third of what it can. The rendered scan is the one worth having.
- **No false alarm on the plain page**, in either mode.
- **It fits the agent contract**: JSON with the rule, the file and line or the element, and exit codes 0 (clean), 2 (findings), 1 (could not scan).
- **The rendered scan needs a browser and a running app.** It found Chromium through the `CHROME_PATH` setting. It does not need Docker.
- **The detector needs no account.** `login` belongs to an account service for extra design catalogues, with a paid tier the documentation says is not on sale yet. The detector left no files in the project or the home folder.
- **The engine is a compiled program** fetched by the package for each operating system (Windows, macOS, Linux), so the pin covers a binary we cannot read line by line.
- Every finding is a "warning" or an "advisory"; none is an error. Which ones block a commit would be our choice, per rule.

**Result:** good enough to adopt. Source scan before a commit (one second, no browser); rendered scan where a browser exists, before a push or as part of the review before a deploy.

