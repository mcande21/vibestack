# Guide for agents: `openspec`

## What this directory is for

What this app does, and what is planned for it, in OpenSpec's form. Read the guide at the app's root first.

## Layout

- `openspec/changes/`: planned work, one folder for each change: a proposal, what the app must do, a design where one is needed, and the tasks. A finished change moves to the `archive` folder inside.
- `openspec/specs/`: what the app does today. Written when a change is archived, never by hand.
- `openspec/templates/`: where a proposal and a task list start.
- `openspec/config.yaml`: the rules for each of those files. Read them before you write one.

- The skills whose names start `openspec-` write these files. `npx openspec`, with the setting `OPENSPEC_TELEMETRY=0`, checks them.
- Every proposal says, in plain words, who can see and who can change each piece of data. A change is built only after the person's yes.

<!-- plumbwell:conventions:start -->
## Conventions

No rule is for this directory alone. The ones in `docs/conventions.md` hold here.
<!-- plumbwell:conventions:end -->

## Testing here

- `npx openspec validate --all --strict` checks the form of every change.
- `plumbwell check changes` fails when code changed with no change open, and when a proposal does not say who can see and change the data.
