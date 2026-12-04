# Design: Which files are Plumbwell's

## Relies on

- `docs/conventions.md`, sections 2 (fail closed), 3 (one source for anything copied; generated files are never edited by hand; the registry) and 4. It proposes no change to them.
- Decision records 0001, 0003 and 0004 (derive state, do not store it: whether a file is unedited is worked out, not remembered).
- Product specification, section 7.7; `openspec/changes/add-checks/design.md` (the registry of checks and `bypassable`); `openspec/changes/add-conventions-build/design.md` (the marks).

## The contract other changes rely on

**Marks.**

| Kind | Mark |
|---|---|
| A whole file that allows comments | A first-line comment: owned by Plumbwell, do not edit, changed by `plumbwell update` |
| A section of a Markdown file | Between `<!-- plumbwell:<name>:start -->` and `<!-- plumbwell:<name>:end -->` |
| A file that allows no comment (JSON) | No mark in the file; the record alone |

**The record.** `.plumbwell/owned.json`, committed: the template version, and for each owned file or section its path, the section name where there is one, and a hash of its content with line endings made the same. Written by the scaffolder and, later, by `plumbwell update`. Files built by a command (`docs/conventions.md`, a guide's "Conventions" section) are not hashed here: `check generated` holds those against their generator.

**Check.** `plumbwell check owned`, registered with `bypassable: false`: it would make every other rule editable. A failure follows the fix-message form, with `fix` the command that restores the file.

**Restore.** `plumbwell owned restore <path>` writes the file back from the installed package's copy of the template.

**Bypass.** A file `bypasses.md` in the open change's folder, one entry each:

```
## imports
Skipped: the feature "billing" imports "accounts".
Why: the two are being merged in this change.
Agreed: yes, on 2026-12-04.
```

`plumbwell check` reads it for the change the current branch is building. An entry with an empty "Why" or no "Agreed" is refused. A bypassed check prints `BYPASSED` with the change's name and the reason, and `--json` lists it under `bypassed`. `plumbwell check --bypass <name> --why "<reason>"` writes the entry so that its shape is always right; it does not ask the person, because the agent does that in conversation and the command cannot know (conventions, section 3: a skill holds judgment and wording).

## Choices

- **The yes is the agent's to get and the file's to show.** A command cannot verify that a person agreed. What it can do is make the bypass impossible to hide: it is a committed file in the change, it is in the pull request, and every run of the check says so.
- **A hash, not a comparison with the package**, so the check needs no network and no installed copy of the same version.
- **`secrets`, `access-rules` and `owned` are not bypassable**; the first two by the owner's ruling, the third because it guards the others.

## Run on

Linux. Hashes are taken with line endings made the same, so that a Windows checkout does not fail. Nothing needs the owner's accounts.

## Tests deferred

- An edit to each kind of owned file in a scaffolded app, on the three operating systems (spec 12.2). `add-test-harness` takes it up.
