# Design tools: which rules block, and what shadcn's own tools add

Written 4 December 2026 for the change `spike-design-tools` (spec 7.5; spec 12.4, spikes 12 and 13). Everything below was run or read on that date. It follows `docs/research/frontend-design-tools.md` and corrects it in four places (see "Corrections to the earlier research"). This is research for the owner; nothing here is decided.

## Conclusion

1. **Eight of the detector's 62 rules can block. The other 54 advise.** The eight are faults a page either has or has not: a script that throws, text that never appears, an image with no source, text below the contrast standard, body text under 12 pixels, a skipped heading level, text cut off by its box, and text hidden under another element. In the trials each fired on every planted fault and never on a sound page, with one exception that is the template's to fix: shadcn's stock red button fails contrast (4.0 to 1 where 4.5 is needed).
2. **Only one of those eight can be seen without a browser.** The source scan finds the patterns it can read in class names (4 rules fired; 7 with a `DESIGN.md` present). The rendered scan found 27 rules. Where there is no browser, the design checks hold almost nothing back, and the check must say so.
3. **The rendered scan runs in this cloud environment**, with the browser already on the machine, no outside network, no Docker and no account. It was tried here only. Every other environment is marked "not tried".
4. **The source scan takes about a tenth of a second and fits before a commit. The rendered scan takes about 1.4 seconds a page, plus 3 to 11 seconds to have the app running, and fits before a push or a deploy, not before a commit.**
5. **shadcn's skill should join the pinned set; shadcn's MCP server should not.** The skill (MIT) is what `plumb-ui` was about to write: use the primitives, use the tokens, compose. The MCP server repeats what the shadcn command already does and cannot be pinned through its own set-up command.
6. **The detector is pinned by one exact line in `package.json`, and its telemetry is turned off by one committed line** (`"telemetry": false` in `.impeccable/config.json`). Both were checked by running them.

## Recommendation

| Choice | Recommend | Costs | Rules out |
|---|---|---|---|
| Which rules block | The eight in the table below, held as Plumbwell's own list. The check reads the detector's JSON and decides from that list; it does not use the detector's exit code | The list is ours to keep current when the pin moves | Blocking on taste. A rule that fired on a sound page never blocks |
| Rendered scan | One call with every page's address, at two widths (1280 and 390), before a push and before a deploy, where a browser is found | 12 to 28 seconds | Running it before every commit |
| No browser | The rendered check reports "skipped" (as `add-design-checks` already says) and names what was not checked: contrast, text size, headings, overflow | Seven of the eight blocking rules do not run there | Calling the app "checked" in such an environment |
| shadcn's skill | Pin it in `skills-lock.json` with the others. `plumb-ui` shrinks to where a component goes, which tool to use when, and two overrides (below) | 248 KB of skill text; one more pin to move | `plumb-ui` restating shadcn's rules |
| shadcn's MCP server | Not in the pinned set. The concierge may offer it, like a vendor's bundle | None | A registry browser inside the agent by default |
| Telemetry | Commit `.impeccable/config.json` with `"telemetry": false`, and have the check also set `DO_NOT_TRACK=1` | None | The skill's catalogue of visual directions, and its update check: both stop when telemetry is off |

## What was tried, and on what

- **The machine.** One cloud agent environment: Ubuntu 24.04, 4 processors, 15 GB of memory, Node.js 22.23.5, running as root, with Chrome for Testing 158 already installed. Nothing was installed into the system and no browser was downloaded.
- **The detector.** `impeccable` 4.13.2 from npm (Apache-2.0), the version npm calls `latest`, with its engine `@impeccable/cli-linux-x64` 0.1.36. Version 4.13.3 was published the same day under the `beta` tag and was not used. Telemetry was off for every run, `login` was never run, and nothing was signed in to.
- **The app.** The template is still a placeholder, so the trial used a stand-in built the way the template will be: Next.js 16.5.0, React 19.3.1, Tailwind 4.3.3, and shadcn 4.24.1 with twelve primitives; 27 source files at the start and 38 once every trial page was added.
- **The pages**, 22 in all:
  - *Six well made*, using only theme tokens and primitives: a landing page, sign-in, an account form, a list with a loading and an empty state, a style page, and the account form in dark mode. Plus the page `create-next-app` ships.
  - *Three sound pages built to tempt the rules*: one with choices a designer could defend (a brand violet, a quotation with a rule down its side, bordered rows inside a settings card, a live status dot, a small label over a headline, a long headline, a paper-coloured panel), and two with sound uses of what the measured rules look at (disabled buttons, placeholder text, closed tab panels and a closed disclosure, a hover tooltip, screen-reader-only text, a truncated file name, a table and a code block that scroll sideways, a superscript, chart labels, an open dialog over text, a caption on a picture, a sticky header, a count badge).
  - *Five deliberately poor*: machine-made looks (purple gradient, gradient text, a chip over the headline, icon tiles, side stripes, cards in cards, a glow, a bounce, buzzwords, a run of dashes); measurable faults (low contrast, grey on colour, 10-pixel text, a skipped heading, tight lines, justified text, capitals, overflow, cramped boxes, an image with no source); the same measurable faults written differently (inline styles, dark mode, another heading skip); broken behaviour (a script that throws, text left invisible, text under a solid box); and raw values in place of tokens.
  - *Seven small pages that each run one script*: a caught error, a logged error, a request that succeeds, one made late, and requests for an address that does not exist.
- **The scans.** The source scan (`impeccable detect --json src/`) three times. The rendered scan (`impeccable detect --json <addresses>`) at 1280 by 800 and at 390 by 844, each page alone and all pages in one call, against both the built app and the development server. The 17-page scan was run twice and gave byte-for-byte the same output.

Everything from the trials lived in a scratch folder outside the repository and nothing was left running.

## 1. Which rules are right every time, and which are taste

`impeccable detect --list-rules --json` lists 62 rules. The detector sorts them itself: 31 "slop" (signs of a machine-made look) and 31 "quality"; 2 at severity "error", 44 "warning" and 16 "advisory". Its exit code is 2 when any error or warning is found, so its own sorting is not ours: a card inside a card is a "warning" and would fail a commit.

31 of the 62 rules fired in the trials. The well-made pages drew only these: the stock red button's contrast (true, see below), one near miss on contrast that the detector itself marks advisory, and "a word alone on the last line", which is advisory.

### Can block (8)

Each fired on every planted case and on no sound page.

| Rule | What it finds | Planted, found | Sound uses tried, none flagged | Scan |
|---|---|---|---|---|
| `script-error` | A script threw while the page loaded | 2 of 2 | A caught error, a logged error, a failed request | Rendered |
| `content-hidden-at-rest` | Most of the page's text stays invisible | 1 of 1 (86% of the text) | Closed tab panels, a closed disclosure, a hover tooltip, screen-reader-only text | Rendered |
| `broken-image` | An image with an empty or missing source | 1 of 1 | (see limits) | Source |
| `low-contrast`, at "warning" | Text below 4.5 to 1 (3 to 1 for large text), with the measured ratio and both colours | 6 of 6 on plain backgrounds, from 1.3 to 3.7 | Disabled buttons, placeholder text, large grey text that passes for its size, slate on a pale tint, a caption on a dark band over a picture | Rendered |
| `tiny-text` | Body text under 12 pixels | 2 of 2 (10 and 10.4 pixels) | A superscript, labels inside a chart | Rendered |
| `skipped-heading` | A heading level is skipped | 2 of 2 | Headings in order across a main column and a side column | Rendered |
| `text-overflow` | Text wider than its box and cut off or spilling | 2 of 2 | A file name shortened with an ellipsis, a table and a code block that scroll sideways | Rendered |
| `text-occlusion` | Text painted under a solid element | 1 of 1 | A sticky header, an open dialog, a caption over a picture | Rendered |

Limits to know:

- **The stock red button fails.** shadcn's destructive button and badge put red `#e7000b` on pink `#fde6e7`: 4.0 to 1. The arithmetic is right, so the rule stays; the template must ship a destructive pair that passes, or a fresh app fails its own check on the first day.
- **Contrast near the line.** The detector marks 4.2 to 4.5 as advisory (stock grey text on the stock grey panel is 4.3). Those advise. Over a gradient the measured figure moves with the window's width (4.2 at one width, 4.1 at another), so text on a gradient can cross the line between widths.
- **`broken-image` is narrow.** It did not find an image whose file is missing, nor one named `placeholder.svg`, in either scan.
- **A thrown error hides the rest.** When a page's script threw during rendering, Next.js replaced the page with its error screen and only `script-error` was reported.
- **Small numbers.** Three of the eight rest on one or two planted cases. They are right by construction (a script either threw or did not), but the list should be tried again on the real template in `add-design-checks`.

### Advise (54)

| Group | Rules | Evidence |
|---|---|---|
| Fired on a sound page (5) | `nested-cards`, `pulsing-dot`, `undersized-ui-text`, `straggler`, `design-system-font-size` | `nested-cards` flagged bordered setting rows inside a card, an ordinary settings layout. `pulsing-dot` flagged a dot beside a real "uploading" status; the rule cannot know the data is live. `undersized-ui-text` was right on a 9-pixel button and an 8-pixel link but also flagged a 10-pixel count on a notification badge, which many designers would keep. `straggler` fired on two of the six well-made pages and on two of the sound ones. `design-system-font-size` fired on shadcn's own button file |
| Measured, right in every trial, one or two cases each (8) | `gray-on-color`, `tight-leading`, `justified-text`, `all-caps-body`, `line-length`, `cramped-padding`, `body-text-viewport-edge`, `design-system-font` | No false alarm: a solid-set two-line headline, a compact table and a badge were all left alone. Too few cases to call "every time". These are the candidates to promote after a trial on the real template |
| A look, not a fault (10) | `side-tab`, `gradient-text`, `ai-color-palette`, `dark-glow`, `hero-eyebrow-chip`, `oversized-h1`, `monotonous-spacing`, `bounce-easing`, `em-dash-overuse`, `design-system-color` | Each fired only on planted cases and none fired on the defensible page (the brand violet, the quotation's side rule and the small label were all left alone). They still describe taste: a person may want a gradient |
| Did not fire (31) | `border-accent-on-rounded`, `overused-font`, `flat-type-hierarchy`, `cream-palette`, `blinking-cursor`, `shape-assembled-illustration`, `organic-clip-path`, `buried-raster`, `hard-offset-shadow`, `radial-halo`, `radial-spotlight-glow`, `marquee`, `icon-tile-stack`, `italic-serif-display`, `kicker-above-heading`, `numbered-section-labels`, `marketing-buzzword`, `aphoristic-cadence`, `extreme-negative-tracking`, `edge-flush-cards`, `first-viewport-column-overflow`, `heading-rhythm`, `unbalanced-heading`, `wide-tracking`, `repeated-container-text`, `clipped-overflow-container`, `design-system-radius`, `gpt-thin-border-wide-shadow`, `repeating-stripes-gradient`, `codex-grid-background`, `theater-slop-phrase` | No evidence either way, so they advise. Three were planted and missed: icon tiles over headings, buzzwords, and widely spaced capitals. `overused-font` names Geist, the font `create-next-app` and shadcn both install; it did not fire through `next/font`, and must never block |

### Raw colours are not caught

`add-design-checks` expects the source scan to catch "a raw colour where a token exists" and name the token. It does not. With a `DESIGN.md` in the app's root the detector adds four rules that compare values with it, and on the raw-values page they found an undeclared font, three colours written in inline styles and several off-scale text sizes. They missed every raw colour written the way an agent writes one in this stack: `text-[#b91c1c]`, `bg-[#0ea5e9]`, `bg-emerald-600`, and the radius `rounded-[13px]`. The colour rule is advisory and names no token. Holding an app to its tokens needs a rule of Plumbwell's own (a pattern over class names), which belongs with the other conventions checks.

## 2. Does the rendered scan run in each agent's cloud environment?

| Environment | Result |
|---|---|
| This one (a cloud agent container, as described above) | **Runs.** Tried |
| Any other agent's cloud environment | Not tried |
| A continuous integration runner | Not tried |
| The Vercel build | Not tried |
| A local machine (macOS, Windows, Linux) | Not tried here; the earlier trial ran it on one machine |

What it needed here:

- **A Chromium-family browser already on the machine.** The detector does not download one. Its documentation gives the order it looks in: the settings `IMPECCABLE_BROWSER`, `PUPPETEER_EXECUTABLE_PATH` and `CHROME_PATH`, then Puppeteer's cache, then the usual system places. This environment already sets `CHROME_PATH`, so the scan ran with nothing added. With the browser hidden it stopped in 0.02 seconds with exit code 1 and "No Chrome, Chromium, Edge, or Brave installation found for URL scanning".
- **A way past the browser's refusal to run as root.** Pointed straight at the browser binary, the scan failed: "Running as root without --no-sandbox is not supported". Two things fixed it: the environment's own `google-chrome` wrapper, which adds the flag, or setting `CI=1`, which the detector's documentation says makes it add the flag itself. A check that sets `IMPECCABLE_BROWSER` to a bare binary must also set `CI` when it runs as root.
- **The app running on the machine.** Both the built app and the development server worked, with the same findings.
- **Nothing else.** With the outside network cut off, the rendered scan gave the same findings (3 pages, 4.3 seconds) and so did the source scan. No Docker. The detector wrote nothing to the home folder; the browser wrote its own profile files there.

One trap: **scan every page in one call.** Given one address, the detector waits for the page's network to go quiet, and a page that asked for a missing address never went quiet: the scan stopped after 30 seconds with exit code 1, three times out of three. Given two or more addresses it shares one browser and waits only for the page to load; the same page then scanned normally. An app with a live connection open would meet the same wait.

**What the source scan misses.** On `.tsx` files it matches patterns in the text and cannot measure anything. In the trials it reported 4 rules (purple gradient, gradient text, bounce, empty image) against the rendered scan's 27, and of the eight blocking rules it can see one. Contrast, text size, heading order, overflow, hidden and covered text, and script errors all need the rendered page. The check on `DESIGN.md` covers the contrast of the token pairs themselves, which is the part of this that needs no browser.

## 3. How long the scans take

Timed on the stand-in app, since the template is not built.

| Scan | Time |
|---|---|
| Source, 27 to 38 files | 0.09 to 0.14 seconds (six runs) |
| Source, 445 files (the same files copied twelve times) | 0.23 to 0.27 seconds |
| Rendered, one page in its own call | 2.3 to 3.9 seconds |
| Rendered, 6 pages in one call | 8.3 seconds (three runs, 8.30 to 8.38) |
| Rendered, 17 pages in one call | 23.7 to 24.8 seconds at either width: about 1.4 seconds a page |
| Getting the app running: build, then start | 10.1 seconds, then 0.7 |
| Getting the app running: development server to its first page | 2.7 seconds; the 6-page scan then took 9.1 to 10.9 |

- **Before a commit:** the source scan fits with room to spare. The detector also has `--changed`, which scans only the files Git reports as changed; that was not timed.
- **Before a push or a deploy:** the rendered scan of the skeleton's six or so pages costs about 12 seconds with the development server and about 19 with a fresh build, at one width; a second width adds about 8. That is too slow for every commit and acceptable before a push.

## 4. shadcn's own MCP server and skills

Read in the `shadcn-ui/ui` repository (MIT) at the commit of 4 December 2026 including the source of its documentation pages for skills and MCP; the `shadcn` package is 4.24.1 (MIT).

**The skills.** The repository holds two. `shadcn` is 299 lines with seven rule files and five reference files (248 KB). It tells the agent to look for an existing component before writing one, to compose from primitives, to use the built-in variants, and to use semantic colours and never raw ones; it has rules for forms, composition, icons and styling, each with wrong and right code; and it drives the shadcn command (`info`, `search`, `docs`, `add`). `migrate-radix-to-base` moves an old app from one component base to another, which a new app never needs.

Tried: `skills add shadcn/ui --skill shadcn` (the `skills` installer, 1.10.1, MIT) copied it to `.agents/skills/shadcn` and wrote its commit and a hash to `skills-lock.json`, the same as Superpowers. No account was needed.

Three things to handle if it is pinned:

- **Its commands say `shadcn@latest`.** That fetches whatever is newest and ignores the app's pin. `plumb-ui` must say to use the app's own pinned shadcn command.
- **It has its own route from `DESIGN.md` to the theme** (a reference file, "Design Systems from DESIGN.md"). In a Plumbwell app the tokens are generated by `plumbwell design build`, so `plumb-ui` must say that route is the only one.
- **Its header uses fields one agent understands** (a command that runs when the skill loads, and a list of allowed tools). Other agents ignore them; the body works without them. Nothing depends on them.

**The MCP server.** `shadcn mcp` is a local server that speaks over standard input and output. Tried in the stand-in app: it started in 1.2 seconds and offered seven tools, all read-only: list the project's registries, list, search and view registry items, find examples, give the command that adds an item, and return a short checklist. A search answered in 0.4 seconds; it needs the network to reach the registry. It needs no account for the public registry (a private registry takes a token).

It should not join the pinned set:

- **It duplicates.** Each tool has a shadcn command that does the same, and the skill already drives those commands.
- **It cannot be pinned by its own set-up.** `shadcn mcp init` writes a configuration that runs `shadcn@latest`, and the add commands the server returns say `@latest` too.
- **It is not agent-neutral as a project file.** Its set-up writes a different file for each of five agents, and for one of them its own documentation says the file is in the home folder and is edited by hand.
- **It adds a start-up fetch and a host to allow** in a cloud environment, for no new ability.

**Does the pinned set then duplicate itself?** The shadcn skill and Impeccable's skill do different work: one says how to build with the primitives, the other judges and improves how the result looks. The overlap is with `plumb-ui`, which is the point: `plumb-ui` gets shorter.

## 5. Pinning the detector and keeping its telemetry off

Checked against the package's README, the repository's README and command contract at the commit of 4 December 2026, the detector's own help text, and by running it.

**Pinning.**

- One exact development dependency: `"impeccable": "4.13.2"`. The package is a small launcher. The engine is a separate package for each operating system (`@impeccable/cli-<system>-<processor>`), listed in the launcher's optional dependencies at an exact version (0.1.36), so `package-lock.json` records the engine with its hash and `npm ci` installs the same binary every time. This was checked in the lock file.
- **Never `@latest` and never the `beta` tag.** On the day of the trial `latest` was 4.13.2 and `beta` was 4.13.3, published a day apart, and the two carry different engines (0.1.36 and 0.1.37). The checks call the installed copy, not `npx impeccable`.
- **If the engine package is missing** (an install that skips optional dependencies, or an unsupported machine), the launcher downloads the same engine version from the project's GitHub releases into the home folder and verifies it against checksums shipped in the package. That path needs the network. It was read, not tried. There is no engine package for Windows on ARM; the launcher falls back to the x64 one.
- **The engine's source is in the repository** (Rust, Apache-2.0). The shipped binary is still what runs, so the earlier point stands: the pin covers a binary, and it moves only on purpose.
- **The skill is pinned separately**, by commit, in `skills-lock.json`. The skill carries its own launcher and names the engine version it expects (0.1.35 at the repository's head, while the npm package pins 0.1.36). When it cannot find that engine beside it or in the home folder it downloads one. How the pinned skill and the pinned package are kept on the same engine, so that the skill never downloads in a cloud environment, was not tried: it needs an agent run.

**Telemetry.** The documentation names three ways to turn it off, and says a project setting cannot be overridden by anything else: `npx impeccable telemetry off` (writes to the home folder, so it is lost with a cloud machine), `DO_NOT_TRACK=1`, and `"telemetry": false` in `.impeccable/config.json` "for the whole project". `IMPECCABLE_NO_TELEMETRY=1` is in the command contract as well.

Tried: `impeccable telemetry status` reported "off (DO_NOT_TRACK is set)" with the variable set, and "off ("telemetry": false in .impeccable/config.json)" with only the file present. With neither it reported "on".

- **Recommend the committed file.** It travels with the repository, so it holds on every machine, for every agent, and for the skill as well as the check. The check sets `DO_NOT_TRACK=1` as a second guard.
- **What telemetry is.** By the documentation: when the skill starts a new design it fetches visual directions from the project's catalogue and records which was chosen, and it checks for updates daily. Turning it off stops all three. The skill's installer asks once at a terminal with yes as the default, which is one more reason to install the skill with the `skills` installer and not with `impeccable install`.
- **What the detector sends.** With telemetry off and the network cut, both scans completed with the same findings, so the detector needs nothing from outside. Whether `detect` contacts anything when telemetry is on was not tried: telemetry stayed off throughout.
- **`login` was not run.** By the documentation it belongs to an optional account that can store scan counts; uploads happen only when someone is signed in and telemetry is on.

## Corrections to the earlier research

`docs/research/frontend-design-tools.md` says:

1. "Every finding is a warning or an advisory; none is an error." In 4.13.2 two rules are errors: `script-error` and `content-hidden-at-rest`.
2. The browser was found "through the `CHROME_PATH` setting". True, and the documented setting is `IMPECCABLE_BROWSER`; three settings are read.
3. "No false alarm on the plain page." Still true of that page. A wider set of sound pages drew findings from five rules, and the stock red button fails contrast.
4. Rendered scan "3 seconds a page". That is one page per call. In one call it is about 1.4 seconds a page.

## Could not be tried, and why

- **Other cloud environments, a continuous integration runner, the Vercel build:** this session has one environment.
- **The real template:** it is a placeholder. Timings and findings are from a stand-in.
- **Impeccable's skill commands, and whether the pinned skill downloads an engine:** these need an agent session driving the skill.
- **Whether `detect` calls out with telemetry on:** telemetry was kept off.
- **Vercel's `web-design-guidelines`:** not part of this change's questions.

## Proposed edits

Nothing below has been made. The product specification, the open questions, the roadmap and the other changes are untouched.

### Product specification (`docs/spec/01-product-specification.md`)

- **7.2, the design table.** Add a row: "shadcn's `shadcn` skill (MIT) | How to build with the primitives: compose, use variants, use semantic colours; drives the shadcn command | The skill, in the app". After the table: "shadcn's MCP server is not pinned; the concierge may offer it."
- **7.2, the paragraph under the table.** Replace "Impeccable's telemetry is turned off in a generated app" with "Impeccable's telemetry is turned off in a generated app by a committed `.impeccable/config.json`". Add: "`plumb-ui` also says to use the app's pinned shadcn command, and that theme tokens come only from `plumbwell design build`."
- **7.5, the design checks table.** Source row: "about a second" becomes "about a tenth of a second". Rendered row: "which finds about three times as much (contrast, tiny text, nested cards)" becomes "which is the only scan that can measure: contrast, text size, heading order, overflow, hidden text, script errors"; "Needs" gains "about 1.4 seconds a page, in one call for all pages".
- **7.5, the paragraph under that table.** Replace with: "Tried on 4 December 2026 on a Next.js, shadcn/ui and Tailwind app with 22 trial pages. Eight rules block: `script-error`, `content-hidden-at-rest`, `broken-image`, `low-contrast` (at the detector's warning level), `tiny-text`, `skipped-heading`, `text-overflow`, `text-occlusion`. The rest advise. Only `broken-image` runs without a browser. See `docs/research/design-tools.md`."
- **7.5, the "Design" row of the skeleton table**, or the primitives row: add "the destructive colour pair is changed from shadcn's stock values so that it meets contrast".
- **9.2, the row "A browser for the rendered design checks".** Cloud cell becomes: "Present in the one environment tried (4 December 2026); elsewhere not tried. Where there is none the rendered check is skipped and says what was not checked".
- **12.4.** Mark spike 12 answered in part: "the rules are sorted; the rendered scan runs in one cloud environment, others not tried". Mark spike 13 answered: "the skill joins the pinned set; the MCP server does not".
- **15, sources.** Add rows, all checked 4 December 2026:
  - "Impeccable's detector: rules, exit codes, browser discovery, telemetry, pinning | <https://github.com/pbakaus/impeccable> (README, `docs/CLI-CONTRACT.md`, `docs/RUNTIME-ENV.md`) · `impeccable` 4.13.2 on npm, `detect --help`, `detect --list-rules`, `telemetry status`, run 4 December 2026"
  - "shadcn's skills and MCP server | <https://github.com/shadcn-ui/ui> (the documentation pages' source `apps/v4/content/docs/(root)/skills.mdx` and `mcp.mdx`, `skills/`, `packages/shadcn/src/commands/mcp.ts`) · `shadcn` 4.24.1, `shadcn mcp` run 4 December 2026"

### Open questions (`docs/build/open-questions.md`)

Three new rows, numbered after the last one in use:

| Question | Why it matters | Default if unanswered |
|---|---|---|
| Does the template change shadcn's stock destructive colours so that they meet contrast, or does the contrast rule allow them? | The stock red button measures 4.0 to 1. A fresh app would fail its own blocking check | Change the colours in the template's `DESIGN.md`; the rule stays strict |
| Does the shadcn skill join the pinned set? | It replaces most of what `plumb-ui` would say, and it is one more outside skill to read before each pin moves | Yes, pinned by commit; `plumb-ui` overrides its `@latest` commands and its own route from `DESIGN.md` |
| May text under 11 pixels on a control (a count on a badge) block a commit? | The rule was right on a 9-pixel button and disputed on a 10-pixel count | It advises |

### Roadmap (`docs/build/roadmap.json`)

No dependency changes. `add-design-checks` still needs `spike-design-tools`. If the owner agrees that a token check is Plumbwell's own rule, it belongs to the change that builds the conventions checks; whether that adds a dependency is that change's call.

### `add-design-checks`

- **Proposal, "What Changes".**
  - "Impeccable pinned … with its telemetry off" gains: "by a committed `.impeccable/config.json` holding `\"telemetry\": false`; the checks also set `DO_NOT_TRACK=1`. The detector is `impeccable` at an exact version from the `latest` tag, never `beta`, and is called from the app's own `node_modules`."
  - Add: "shadcn's `shadcn` skill pinned in the lock file. shadcn's MCP server is not pinned."
  - "Which detector rules block and which advise" gains: "eight block (listed in `docs/research/design-tools.md`); the check decides from its own list, read from the detector's JSON, and ignores the detector's exit code and severity, except that `low-contrast` blocks only at the detector's warning level."
  - The rendered check gains: "run as one call with every page's address, at 1280 and 390 wide. Plumbwell looks for a browser itself before calling the detector, and sets `CI` when running as root so the browser can start."
  - `plumb-ui` gains: "use the app's pinned shadcn command, not `@latest`; theme tokens come only from `plumbwell design build`."
- **Proposal, "Impact".** `templates/default` gains `.impeccable/config.json` and a destructive colour pair that meets contrast.
- **Proposal, "Design waits on".** Remove the line; the spike has answered it, apart from the environments not tried.
- **Spec, scenario "A raw colour in a component".** The detector does not catch raw colours written as Tailwind classes and names no token. Replace the scenario with one the detector does meet: "GIVEN a page with an image whose source is empty WHEN the source check is run THEN it exits 1 and names the rule, the file and line". Move "a raw colour where a token exists" to the conventions checks as a rule of Plumbwell's own.
- **Spec, scenario "A clean app".** Add to the GIVEN: "whose destructive colours meet contrast".
- **Spec, requirement "The rendered check is skipped where it cannot run".** Add: "The skipped result SHALL name what was not checked." Add a scenario: "GIVEN a page that keeps a request open WHEN the rendered check is run THEN it finishes without waiting for the network to go quiet".
- **Spec, requirement "Rules block or advise".** Add a scenario: "GIVEN a finding of `low-contrast` that the detector marks advisory WHEN the check is run THEN it is reported as advice".
- **Spec, requirement "The adopted tools are pinned, with telemetry off".** "The detector's telemetry SHALL be off" gains "through a file committed in the app, so that it holds on every machine". Add the shadcn skill to the pinned skills.
- **Tasks.** 2.1 gains "and commit `.impeccable/config.json`". 2.2: replace "Add shadcn's tools only if the spike says so" with "Pin shadcn's `shadcn` skill; do not add its MCP server". Add 2.3: "Change the template's destructive colour pair so it meets contrast." Add 2.4: "Find out how the pinned Impeccable skill and the pinned package stay on one engine version, so the skill does not download an engine; record the answer." 3.4 gains "all pages in one call, two widths". 5.1 gains "and run the eight blocking rules against the real template's pages, promoting or demoting from what is found".
