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

**Owned sections** are wrapped in a pair of comment lines, `<!-- plumbwell:start <section> -->` and `<!-- plumbwell:end <section> -->`. Text outside them is the person's. `add-owned-files` builds the check and may change the mark's form; it then changes it here.

**The routing table** has two columns, "The person says something like" and "Do this", with the seven rows of the product specification's section 6.2. A skill is named by its folder name.

**Budget:** under 200 lines (spec 7.6).

## Choices

- **Short imperative lines, one rule each.** An agent reads the whole file every session; a paragraph costs more than a line and is followed less.
- **The first line is an instruction, not a welcome.** Not every agent has a hook to run at the start of a session, so the guide does that job (spec 5.5, 6.2).
- **Rows naming skills that do not exist yet are still written.** The template is not shipped until the phase ends. The check that every named skill is installed belongs to `add-method-to-template` (`plumbwell guides check`); until then the row is checked by reading.

## Run on

Linux. The file is text and does not differ by operating system. Nothing needs the owner's accounts.

## Tests deferred

- A scripted session graded on whether each kind of request reaches the right skills (spec 12.2). It waits on `research-test-agent-runs` and `add-test-harness`.
- There is no pure logic here, so there are no unit tests.
