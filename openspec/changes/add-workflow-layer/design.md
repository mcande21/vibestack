# Design: OpenSpec and Superpowers in a generated app

Everything below was checked on 7 December 2026, on Linux (Node.js 22.23.5, npm 10.9.9), by running each tool in a scratch copy of the template and reading what it wrote. Nothing was run on macOS or Windows. No account was needed and none was used.

## What this relies on

- `docs/conventions.md`: section 3 (one source for anything copied; state that can be checked is not stored), section 5 (a fact is checked and dated; versions are exact), section 7 (name the outcome, not one agent's feature).
- Decision records 0001 (published protocols only), 0002 (OpenSpec and Superpowers are the workflow), 0004 (derive state), 0011 (rely on the agent's environment).
- `docs/build/decisions.md`, 7 December 2026: D34 (pinned skills also reach `.claude/skills/`), D35 (the Superpowers plugin beside the pinned copies is allowed), D17 (all of Superpowers' skills), D12 (npm).
- `templates/AGENTS.md`: no symbolic links; exact versions; text that ships names no one agent's feature.

It proposes no change to a convention.

## The pins

| Piece | Pin | Licence | How it is pinned |
|---|---|---|---|
| OpenSpec command | `@fission-ai/openspec` 2.2.0 (published 24 November 2026) | MIT, FISSION AI INC | `devDependencies` in `templates/default/package.json`, and `package-lock.json` |
| OpenSpec's skills | The seven that 2.2.0 carries inside its package | MIT | The same pin: `openspec init` writes them from the installed package, with no download |
| Superpowers' skills | `obra/superpowers` at commit `22f0b463e7a5e579904dd6211a520321035526f7` (tag v7.0.2, also the head of `main` on the day) | MIT, Jesse Vincent | `templates/default/skills-lock.json` |
| The `skills` installer | `skills` 1.10.1 (published 4 December 2026) | MIT, Vercel | Named with its version every time it is run: `npx --yes skills@1.10.1` |

Why these:

- **OpenSpec 2.2.0, not 2.3.0.** 2.3.0 came out on 2 December 2026. 2.2.0 is the version this repository itself works with, so what we learn here holds there. 2.3.0 was read for one thing only: it does not add a way to require a section of a proposal either.
- **`skills` 1.10.1, not the copy OpenSpec brings.** OpenSpec 2.2.0 depends on `skills` 1.8.1, so `npx skills` inside an app runs 1.8.1. The installer's own documentation says the lock file records the `commit` only from 1.9.0. The version is therefore always written out.
- **The installer is not a dependency of the app.** It is run when pins are made or moved, not when the app runs.

## What each tool wrote

### OpenSpec

Command, run in the app's folder after `npm install --save-dev --save-exact @fission-ai/openspec@2.2.0`:

```sh
OPENSPEC_TELEMETRY=0 npx openspec init --tools agents,claude --scope project --no-animation .
```

Checked against `openspec init --help` of 2.2.0. It asked nothing with standard input closed. It wrote:

- `openspec/config.yaml` (comments and `schema: spec-driven` only), `openspec/specs/.gitkeep`, `openspec/changes/archive/.gitkeep`.
- `.agents/skills/`: seven skills (`openspec`, `openspec-apply-change`, `openspec-archive-change`, `openspec-explore`, `openspec-propose`, `openspec-sync-specs`, `openspec-update-change`), ten files, and a marker file `.agents/skills/.openspec-target` listing the tools it set up.
- `.claude/skills/`: seven **symbolic links** into `.agents/skills/`.
- On the machine, outside the app: a list of known projects under the person's data folder. Nothing else.

The template may hold no symbolic link, and OpenSpec has no flag for copies. Its own fallback where a link cannot be made copies `SKILL.md` alone, which would leave the `openspec` skill without its three reference files. So each link was replaced in the scratch copy by a full copy of the folder it pointed to (`cp -R`), with no file edited. The two folders are equal, file for file.

### Superpowers

```sh
DISABLE_TELEMETRY=1 DO_NOT_TRACK=1 npx --yes skills@1.10.1 add \
  obra/superpowers@22f0b463e7a5e579904dd6211a520321035526f7 \
  --skill '*' --agent universal claude-code --copy --yes
```

Checked against `skills --help` and the `README.md` and `docs/` inside the 1.10.1 package: `owner/repo@<full commit>` pins a commit; `--copy` writes copies in place of links; `universal` is `.agents/skills/` and `claude-code` is `.claude/skills/`. It was run with no GitHub token in the environment. It wrote:

- Fifteen skills, 80 files, into `.agents/skills/`, and the same again into `.claude/skills/`: `brainstorming`, `diagnosing-superpowers`, `dispatching-parallel-agents`, `executing-plans`, `finishing-a-development-branch`, `receiving-code-review`, `requesting-code-review`, `subagent-driven-development`, `systematic-debugging`, `test-driven-development`, `using-git-worktrees`, `using-superpowers`, `verification-before-completion`, `writing-plans`, `writing-skills`.
- `skills-lock.json`, version 2. One entry per skill:

```json
"brainstorming": {
  "commit": "22f0b463e7a5e579904dd6211a520321035526f7",
  "computedHash": "<SHA-256, lower-case hex>",
  "installMode": "copy",
  "ref": "22f0b463e7a5e579904dd6211a520321035526f7",
  "skillPath": "skills/brainstorming/SKILL.md",
  "source": "obra/superpowers",
  "sourceType": "github"
}
```

The hash is documented in the installer's README ("Lock File Content Hash"): every file of the skill's folder, sorted by path, each fed as path, a NUL byte, its length, a NUL byte and its content into one SHA-256, with CRLF made LF in text files. It was recomputed here by a separate script for all fifteen skills in both folders: all match. After one line was added to one `SKILL.md`, the script named that skill, and `skills list --json` gave it `"status": "modified"`.

The lock file holds Superpowers' skills only. OpenSpec's skills have no entry: their pin is `package.json`.

### Telemetry

| Tool | Collects by default | Turned off by |
|---|---|---|
| OpenSpec | Command names and its version | `OPENSPEC_TELEMETRY=0` or `DO_NOT_TRACK=1`; off by itself when `CI` is set |
| `skills` installer | Anonymous usage, and a security-audit request to its own site | `DISABLE_TELEMETRY=1` or `DO_NOT_TRACK=1` |

Both were off for every run here. In a generated app the guide tells the agent to run `openspec` with `OPENSPEC_TELEMETRY=0`. Neither tool has a setting that lives in the repository.

## The contract other changes rely on

Paths in a generated app:

| Path | Holds | Whose |
|---|---|---|
| `openspec/config.yaml` | The stack's context and rules | Plumbwell's |
| `openspec/templates/proposal.md`, `openspec/templates/tasks.md` | Where a proposal and a task list start | Plumbwell's |
| `openspec/changes/`, `openspec/changes/archive/`, `openspec/specs/` | Planned work, finished work, what the app does | The app's |
| `.agents/skills/<name>/` | Every pinned skill | Plumbwell's |
| `.claude/skills/<name>/` | A copy of each, file for file | Plumbwell's |
| `.agents/skills/.openspec-target` | OpenSpec's own list of the tools it set up; `openspec update` reads it | OpenSpec's |
| `skills-lock.json` | Commit and hash of each of Superpowers' fifteen skills | Plumbwell's |
| `.plumbwell/local.json`, key `lessons_given` | An array holding any of `proposal`, `tasks`, `archive` | This machine's |

The command is `npx openspec`. The headings a proposal must carry are those of `openspec/templates/proposal.md`; the one a check must look for is exactly `## Who can see and change the data`. A task list's last group is headed `Checks`.

For `add-doctor`: compare each folder under both skills folders with its `computedHash`; the fifteen names come from the lock file, and OpenSpec's seven are compared between the two folders only. For `plumbwell update` (phase 2): `openspec update` will try to turn the copies in `.claude/skills/` back into links, so the copies must be made again after it.

## The rules in `config.yaml`

The full text is `templates/default/openspec/config.yaml`. In short:

- **Context:** the person is not a developer and agrees from a short summary; the stack; every piece of data has an owner; the browser never reaches the database; migrations only, with Row Level Security in the same file; no secret in any artifact; one change, one branch; the plan lives in the change's `tasks.md`.
- **Proposal:** starts from the template and keeps its headings; "Who can see and change the data" names each piece of data and says in plain words who can see, add, change and delete it, and is never left out or empty; ends with "In short", three to five sentences the person can say yes to.
- **Specs:** a scenario for someone who must not see or change the data, and one for a failure.
- **Design:** each policy beside the plain sentence it carries out; which server query or action each screen calls.
- **Tasks:** ends with a group headed "Checks" that runs the app's checks, looks at the running app and tells the person what happened; no task skips a check without a yes.
- **Apply and archive:** only an approved change, one task at a time, ticked as done; stop when a task cannot be done as agreed; archive only after the person accepts.

`openspec instructions proposal`, `tasks` and `apply` were run in the scratch app and print these rules to the agent.

## What OpenSpec cannot enforce

**OpenSpec 2.2.0 does not reject a proposal that has no access section, and cannot be made to.** Tried: two example changes, the same but for that section, both pass `openspec validate --all --strict`. Its validation of a proposal is fixed (a "Why" and a "What Changes" section); `config.yaml` rules and a schema's templates are instructions to the agent, not checks. 2.3.0 is the same.

What holds the rule today:

1. The rule in `config.yaml`, which OpenSpec gives the agent every time it writes a proposal.
2. The template, which carries the heading.
3. The guide's first row and "Asking for the yes", which make the access sentence part of what the person agrees to.

None of these fails a command. The specification's sentence "a proposal without the access section does not validate" (6.2) and this change's scenario "A proposal with no access section" need a check of our own. Its home is a `plumbwell check` subcommand (FR-METH-008), in `packages/plumbwell`, which this session could not edit. The rule for it: every `openspec/changes/<name>/proposal.md` outside `archive` has the heading `## Who can see and change the data` with at least one line of text under it that is not a comment or a placeholder in angle brackets. Tasks 2.3b, 5.1 and 6.1b stay open for it.

The same holds for "the pinned version is a range" and "a pinned skill was edited": the template's check and `doctor` are where those fail, and neither is built here. The proof above was by hand.

## Where "the lesson was given" is kept

In `.plumbwell/local.json`, under `lessons_given`, as the proposal's default says (spec 5.3: the person's stated preferences). `doctor` keeps keys it does not know when it writes that file (`packages/plumbwell/src/doctor/state.ts`).

That file is ignored by Git, so a cloud session starts without it. Two things keep the lesson from repeating there: a finished change in `openspec/changes/archive/` counts as all three lessons given, which can be checked and is not stored (decision record 0004); and where neither says, the agent gives one sentence and carries on, as the third scenario asks. This second signal is an agent's call; it wants a row in `docs/build/decisions.md`.

## How a short-path fix is recorded

By a commit of its own whose message is one plain sentence: what was fixed and why. No file is added. Small means it puts right what was already agreed, in a few files, with no new screen, setting, library, table or column. The flag that lets such a commit past "no code without an open change" belongs to the change that builds that check.

## The guide

Lines were added inside two existing sections of `templates/default/AGENTS.md`; no section was added. It is 149 lines.

- "Start here": `using-superpowers` is the first item. It also says that a skill named with a prefix is the one of the same name here, because that skill's own text writes `superpowers:brainstorming`.
- "How requests are handled": asking for the yes; building; the short path (what is small, the record, when to leave it); where two skills overlap; teach once; how to run `openspec`.

Nothing is said about the Superpowers plugin (D35). No line names one agent's way of loading a skill.

## One edit outside the plan

`templates/default/eslint.config.mjs` ignores `.agents/**` and `.claude/**`. Without it `npm run lint` fails on a fresh copy: the pinned skills carry scripts written to other rules, and they are not ours to edit.

## Open points for the owner

- **Licence notices.** The installer does not copy Superpowers' `LICENSE` file. MIT asks that the notice travel with copies. A notices file in a generated app is a product decision; none was added.
- **Windows** was not tried (task 0.1b). The copies hold no link. Ten scripts in each folder carry the executable bit, which Windows does not use.
- **This repository's own sessions** may now be offered the template's skills when they work under `templates/default`. They are product files, as `templates/AGENTS.md` says of the guide.
- **Size.** Twenty-two skills in each of two folders is about 1.7 MB and 181 files in every new app.

## Tests deferred

- No unit test: this change is a guide, configuration and pinned files, with no code of ours. A guide and a configuration file have no unit tests.
- The check on the access section and the comparison of skills with the lock file, each with its unit tests, wait for the changes that build them (above).
- Whether naming `using-superpowers` in the guide works as well as a hook, and what a session does with each skill offered twice, are trials that wait on the owner (`docs/research/agent-surfaces.md`).
- The specification's evaluation of the routing table by running agents (12.2) is not written now.
