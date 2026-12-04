# Rule catalogues for coding agents, and the method sources to draw on

Read on 4 December 2026. What could not be confirmed is listed at the end.

## Conclusion

- The only prior art with a unit that is validated and built is "one rule per file" (Vercel's and Supabase's best-practice skills). Copy that shape and add what none of them has: a stable id, a one-line summary, where the rule applies, its source, and its check.
- Every catalogue surveyed is advice only. None checks the person's code. A rule that matters needs a check.
- Rules an agent must always follow belong in the text it always reads, kept short. A skill that waits to be triggered is not enough: in Vercel's own measurement a skill alone gave no gain.

## Prior art

| Catalogue | Unit of a rule | Metadata | How rules are chosen and loaded | Enforcement | Source |
|---|---|---|---|---|---|
| Vercel `react-best-practices` | One file per rule (70), with explanation, incorrect and correct code | `title`, `impact` (six levels), `impactDescription`, `tags`; section from the file name's prefix | A build script compiles every rule into one `AGENTS.md` (108 KB); `SKILL.md` is a one-line-per-rule index. All or nothing; no selection per project | A validator checks the rule files' shape; the examples become test cases for model evals. Nothing checks the user's code | <https://github.com/vercel-labs/agent-skills/tree/main/skills/react-best-practices> |
| Supabase `supabase-postgres-best-practices` | The same shape (31 rules) | The same four fields; eight categories ranked by impact | Not compiled. `SKILL.md` lists the categories and tells the agent to read single files as needed | None on user code | <https://github.com/supabase/agent-skills> |
| Cursor project rules | One `.mdc` file | `description`, `globs`, `alwaysApply` | Always; attached when a file matches the glob; pulled in by description; or by hand | None | Cursor's documentation |
| `AGENTS.md` | Plain Markdown | None | Nested files; the closest one to the edited file wins | The agent runs the checks the file lists | <https://agents.md> |
| Codex's loading of `AGENTS.md` | The same file | None | Joined from the root down to the working directory; stops at 32 KiB by default | None | <https://developers.openai.com/codex/guides/agents-md> |
| Claude Code (one agent only) | `CLAUDE.md`, or a topic file under `.claude/rules/` | Optional `paths:` globs | Imports load eagerly and save no context; path-scoped rules load when a matching file is touched | "They aren't enforced configuration"; use a hook to block | <https://code.claude.com/docs/en/memory.md> |
| npm `vibestack` 0.1.2 (unrelated, marked work in progress) | A whole guide or cheat sheet per tool | Category, name, files per framework | A command downloads a file into a folder; the user links it by hand | None | <https://www.npmjs.com/package/vibestack> |
| OpenSpec `config.yaml` | One-line strings | Keyed by artifact | `context` goes into every planning artifact; `rules` into the one named | None | <https://github.com/Fission-AI/OpenSpec/blob/main/docs/customization.md> |

## How long can always-read text be

- Claude Code's documentation: "target under 200 lines per CLAUDE.md file. Longer files consume more context and reduce adherence." Imports do not reduce the cost. A rule that cannot bend should be a hook.
- Vercel's evaluation of 27 January 2026 (Next.js 16 APIs): baseline 53%; a skill alone 53%, never invoked in 56% of cases; a skill plus an explicit line in `AGENTS.md` 79%; an 8 KB compressed index in `AGENTS.md` 100%. <https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals>
- Codex stops reading at 32 KiB in total.

## Recommended design

- **One rule per file**, with: `id` (stable, prefixed by area), `title`, `summary` (one imperative line, the only text that is always loaded), `tier` (always, directory, on demand), `scope` (which directory guide receives it), `impact`, `source` (an address), `check` (what kind and where), `record` (a decision record, if any), `added_by` (the base set, or a library entry). The body: why, incorrect, correct, how to verify.
- **Assemble when the app is made, by a command, the same way every time.** Summaries of the always tier go into the root guide as an index; directory-tier rules go into the guide of the directory they apply to; full bodies stay in a reference folder the agent reads when it works on that area.
- **Give the root file a budget and fail the build over it**: under 200 lines and about 8 KB, so roughly 20 to 30 one-line rules plus commands.
- **Do not rely on a skill being triggered for a foundational rule.** Put the index and a "read this before touching that" line in the always-read text.
- **Every rule of the highest impact has a check.**
- **A library entry adds rule files**, tagged with the entry, and assembly runs again so the index, the guides and the checks stay in step and can be removed.
- **Every rule records its source**, so a stale one can be found.

## Method sources, and what each implies here

| Source | Rules it implies for this kind of app | Address |
|---|---|---|
| The Twelve-Factor App | Settings and secrets only in the environment; build, release and run are separate, with no editing in production; preview and production use the same services; dependencies in a lockfile; logs to standard output | <https://12factor.net> |
| OWASP Top 10:2025 | The section list for security rules: access control, misconfiguration, supply chain, injection, authentication, logging, handling of exceptional conditions | <https://owasp.org/Top10/2025/> |
| OWASP Authorization cheat sheet | Deny by default; check permission on every request, on the server; test the authorization logic | <https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html> |
| OWASP cheat sheets: input validation, error handling, logging, secrets, dependencies | Validate against a schema of what is allowed; generic errors to the person, detail in the server log; never log a password, token or session id; no secret in code; scan dependencies from the start | <https://cheatsheetseries.owasp.org> |
| OWASP API Security 2023, API4 | Limit the rate and the cost of sign-in and expensive endpoints, including spend on outside services | <https://owasp.org/API-Security/editions/2023/en/0xa4-unrestricted-resource-consumption/> |
| Fowler, Parallel Change | A breaking change goes in three steps: expand, migrate, contract. Never rename or drop a column in the release that stops using it | <https://martinfowler.com/bliki/ParallelChange.html> |
| Fowler and Sadalage, Evolutionary Database Design | Every database change is a migration, kept with the code | <https://martinfowler.com/articles/evodb.html> |
| Google engineering practices, small changes | One self-contained change that does one thing; about 100 lines is reasonable, 1,000 is usually too large | <https://google.github.io/eng-practices/review/developer/small-cls.html> |
| Trunk-based development | A branch lives a couple of days at most, with one in flight at a time | <https://trunkbaseddevelopment.com/short-lived-feature-branches/> |
| Conventional Commits | A typed prefix on each commit. Aimed at libraries and versioning; if used, the agent writes the prefix and the person never has to learn it | <https://www.conventionalcommits.org/en/v1.0.0/> |
| Nygard's decision records; MADR | Title, context, decision, status, consequences; a replaced record is kept | <https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions> · <https://adr.github.io/madr/> |
| Newman, Backends for Frontends | One server-side backend per user experience, owned with that interface, not a general-purpose API. Here: the app's handlers and actions serve this interface only, and the browser calls no outside service directly | <https://samnewman.io/patterns/architectural/bff/> |
| bulletproof-react; Feature-Sliced Design | Most code lives under a feature folder; no imports between features; imports flow one way (shared, then features, then the app); enforced by a lint rule on import paths | <https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md> · <https://feature-sliced.design/docs/reference/layers> |
| DORA | Small changes that can be released, merged at least daily; automated deploys; fast rollback | <https://dora.dev/capabilities/working-in-small-batches/> |

## Not verified

- Cursor's guidance on rule size, and the Cursor details generally: its documentation addresses redirected to another site, and the page read there is the source.
- Any OpenAI guidance on the length of `AGENTS.md` beyond the 32 KiB limit.
- Guidance on zero-downtime Postgres migrations beyond Fowler (lock-safe statements and the like).
- The Twelve-Factor pages beyond their titles; OWASP Top 10 entries beyond their titles; individual ASVS requirements.
- Vercel's and Supabase's build tooling was read, not run.
