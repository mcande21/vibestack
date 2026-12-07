# Design: The guide a person's agent reads

## Relies on

- `docs/conventions.md`, sections 3 (one source for anything copied) and 7 (name the outcome, not one agent's feature). It proposes no change to them.
- Decision records 0001, 0002, 0003 and 0011.
- Product specification, sections 5.5, 6.2, 7.1, 7.3, 7.6, 7.7 and 11.1. `docs/research/hooks.md`, for what a line in `AGENTS.md` can do without a hook.

## The contract other changes rely on

**Paths in a generated app:** `AGENTS.md` and `CLAUDE.md` at the root. `CLAUDE.md` is the single line `@AGENTS.md`.

**Sections of `AGENTS.md`, in this order and with these headings.** Later changes fill or extend a section; they do not add a top-level one without changing this design.

| Heading | Holds | Filled by |
|---|---|---|
| Start here | The first line of a session: the quick `doctor`, then the first skill of the session | This change; `add-workflow-layer` adds the skill |
| How requests are handled | The routing table | This change |
| Rules that do not bend | Needs a yes each time; never | This change |
| How this app is built | The architecture rules in short, and where things go | This change; `add-conventions-build` generates the rule lines |
| When to stop and ask | The cases | This change |
| Where to look | Conventions, decisions, directory guides, the library | This change |
| This app's own notes | Whatever the person's agent records about this app | The person; never Plumbwell |

**Owned sections.** Each of the six sits, heading included, between `<!-- plumbwell:<name>:start -->` and `<!-- plumbwell:<name>:end -->`. The names are `start-here`, `requests`, `rules`, `architecture`, `stop-and-ask` and `where-to-look`. This is the form `add-conventions-build` and `add-owned-files` already use; the first draft of this design had the words the other way round. Text outside the marks is the person's. `add-owned-files` builds the check.

**The person's part.** A seventh heading, "This app's own notes", closes the file outside every mark. Without it an agent with something to record about one app has nowhere to put it but an owned section.

**The routing table** has two columns, "The person says something like" and "Do this", with the seven rows of the product specification's section 6.2. A skill is named by its folder name.

**Budget:** under 200 lines (spec 7.6). As written it is 143, which leaves room for the lines later changes add.

**Next.js stays out of the file.** `templates/default/next.config.ts` sets `agentRules: false` and `experimental.agentUpgrade: false`. Other changes that edit that file keep both.

## Choices

- **Short imperative lines, one rule each.** An agent reads the whole file every session; a paragraph costs more than a line and is followed less.
- **The first line is an instruction, not a welcome.** Not every agent has a hook to run at the start of a session, so the guide does that job (spec 5.5, 6.2).
- **Rows naming skills that do not exist yet are still written.** The template is not shipped until the phase ends. The check that every named skill is installed belongs to `add-method-to-template` (`plumbwell guides check`); until then the row is checked by reading.

- **`plumbwell` is written as the specification writes it, with `npx plumbwell` given once.** The app's package manager is npm (D12), so `npx` is the app's own way to run it and no agent's feature.
- **The architecture rules are a short hand-written list, not the 23 always-read rules.** The list covers the eight rules of spec 7.3 and the always-read rules an agent breaks first. The full index is `docs/conventions.md`; `add-conventions-build` decides whether its generated lines replace this list.
- **Two items are added to "yes, each time" beyond spec 11.1:** going live for real users (spec 4.3) and skipping a check (spec 7.7). "Never" gains the CAPTCHA rule and the two checks no yes can skip (spec 7.7).
- **The voice rules of spec 6.4 sit under "When to stop and ask"**, as "How to ask", because asking is where they matter. The one-time lesson (FR-FLOW-013) is left to `add-workflow-layer`.
- **`using-superpowers` is not named yet.** `add-workflow-layer` adds it to "Start here" with the skill itself, along with the detail of the short path. The guide gives the short path one line so the table can be followed today.
- **What the guide does when a named skill is missing:** it sends the agent to the full `doctor`, and tells it not to make up the skill's process.

## How `next dev` is kept out of the file (D37)

Next.js 16.5.0 writes two blocks into `AGENTS.md` each time `next dev` starts, each with its own switch:

| Block | Switch in `next.config.ts` | What else the switch does |
|---|---|---|
| `nextjs-agent-rules`: read the documentation in `node_modules/next/dist/docs/` | `agentRules: false` | Nothing. The guide's "Where to look" carries the same pointer |
| `nextjs-agent-upgrade`: follow the command's upgrade reminders | `experimental.agentUpgrade: false` | Turns off the upgrade reminders in `next dev` and `next build`, which by default report security advisories. It is also an experimental option, so its name may change |

The research named only the first; the second was found by trying. Checked on 7 December 2026 in the Next.js documentation (`agentRules` and `agentUpgrade` under the `next.config.js` reference, through Context7 and in the copy inside the installed `next` 16.5.0 package), and tried in a copy of the template: with neither setting both blocks were written; with `agentRules: false` alone the upgrade block was still written; with both the file was byte for byte the same after the server had started and answered a page, and a deleted `AGENTS.md` was not made again. A third block, for `experimental.agentFeedback`, is off unless turned on.

For the owner: losing the security-upgrade reminder is the cost of the ruling. `doctor` or `plumbwell update` is the natural place to put it back; no change plans that yet.

## Named here, built later

Checked by reading on 7 December 2026. Everything else the guide names is in the template today.

| The guide names | Comes with |
|---|---|
| `plumbwell doctor` (`--json`, `--quick`), `plumb-status` | `add-doctor` |
| `plumbwell check` | `add-checks` |
| `plumbwell` as a development dependency of the app (so that `npx plumbwell` runs it) | Not in the template's `package.json` yet, and no change's proposal says it adds it there. Nothing is published to npm, so `add-scaffold-command` is the likely place; the owner should name it |
| `plumb-concierge` | `add-concierge` |
| `plumb-ship` | `add-ship-and-undo` |
| `plumb-ui` | `add-design-checks` |
| `plumb-conventions`, `docs/conventions.md` | `add-conventions-build` |
| `brainstorming`, `systematic-debugging`, `verification-before-completion`, `openspec-propose`, `openspec-apply-change`, `openspec-archive-change`, `.agents/skills/`, `openspec/changes/`, `openspec/specs/` | `add-workflow-layer`, which checks each name against the versions it pins |
| `docs/decisions/`, a guide in each directory | `add-method-to-template` |
| `DESIGN.md` | `add-design-file` |
| `src/lib/supabase/`, `src/types/database.ts`, `supabase/migrations/` | `add-auth-and-starter-schema` |
| The library, and how an entry is fetched | `add-library-foundation`, which replaces the one line in "Where to look" with its own |
| `node_modules/next/dist/docs/` | There once the app's packages are installed |

`docs/build/roadmap.json` itself spells only `plumb-status`, `plumb-concierge`, `plumb-ui` and `using-superpowers`; the other names were checked against each change's proposal or design.

## Checked by hand

- Lines: 143 (`wc -l`), under 200.
- Every path in the guide exists in the template or is in the table above.
- No agent, and no button, file or command of one agent's environment, is named. Secrets, the web preview and sign-ins are each worded as an outcome.
- `pnpm template:check` passes with the two files and the changed `next.config.ts`.

## Run on

Linux. The file is text and does not differ by operating system. Nothing needs the owner's accounts.

## Tests deferred

- A scripted session graded on whether each kind of request reaches the right skills (spec 12.2). It waits on `research-test-agent-runs` and `add-test-harness`.
- There is no pure logic here, so there are no unit tests.
- The check that fails a guide of 200 lines or more is `plumbwell conventions build --check` (`add-conventions-build`), and the check that every named skill is installed is `plumbwell guides check` (`add-method-to-template`). Until they exist both scenarios in the spec are met by reading.
