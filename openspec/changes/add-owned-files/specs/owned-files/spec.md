# owned-files

## Purpose

Making it plain which files in a generated app are Plumbwell's and which are the person's, so that Plumbwell's can be improved later without touching the person's work, and so that a check cannot be quietly edited away.

## ADDED Requirements

### Requirement: What Plumbwell owns is marked

Every file or section Plumbwell owns in a generated app SHALL be marked as Plumbwell's and as not to be edited by hand: its own skills, the pinned outside skills, the base rules and the files built from them, the Git hooks, the hooks for each agent, the continuous-integration file, and marked sections of `AGENTS.md` and of the directory guides. Everything else is the person's. (spec 7.7)

#### Scenario: A new app

- **GIVEN** an app just scaffolded
- **WHEN** the record of owned files is read
- **THEN** every file and section in the list above is in it
- **AND** nothing under `src` or `supabase`, no decision record, `DESIGN.md`, and no change or spec of the app is in it

#### Scenario: A guide with both kinds of text

- **GIVEN** a directory guide with a marked section and the person's own sections
- **WHEN** the person's agent edits its own section
- **THEN** `plumbwell check owned` exits 0

### Requirement: An edited owned file fails a check

`plumbwell check owned` SHALL fail when a file or section Plumbwell owns differs from what Plumbwell wrote, and SHALL say which file and how to put it back. (spec 7.7)

#### Scenario: A hook file was edited

- **GIVEN** a Git hook file changed by hand
- **WHEN** `plumbwell check owned` is run
- **THEN** it exits 1, names the file, and gives the command that restores it

#### Scenario: An owned file was deleted

- **GIVEN** an owned skill's file that is missing
- **WHEN** `plumbwell check owned` is run
- **THEN** it exits 1 and names the missing file

#### Scenario: The record itself is missing

- **GIVEN** an app whose record of owned files is gone
- **WHEN** `plumbwell check owned --json` is run with no terminal to prompt in
- **THEN** it exits 1 with one JSON document saying the record is missing, and does not pass

### Requirement: A check is bypassed only with the person's yes, in writing

A check SHALL be bypassed only by a bypass written into the open change, naming the check, what is skipped and why, after the person has said yes. The agent's guide SHALL tell the agent to say what is being skipped and why before asking. A check run with a written bypass SHALL say that it was bypassed, every time. (spec 7.7; owner's decision, 4 December 2026)

#### Scenario: A bypass the person agreed to

- **GIVEN** an open change holding a bypass for the `imports` check with its reason
- **WHEN** `plumbwell check imports` is run and the rule does not hold
- **THEN** it exits 0
- **AND** the output says the check was bypassed, by which change and why

#### Scenario: A bypass with no open change

- **GIVEN** no open change
- **WHEN** a check is run with a bypass asked for
- **THEN** the bypass is refused and the check's result stands

#### Scenario: A bypass with no reason

- **GIVEN** a bypass written with the reason left empty
- **WHEN** the check is run
- **THEN** the bypass is refused and the output says a reason is needed

### Requirement: The secret scan and the access-rule checks cannot be bypassed

No bypass SHALL apply to the `secrets` check or the `access-rules` check. (spec 7.7)

#### Scenario: A bypass written for the secret scan

- **GIVEN** an open change holding a bypass for the `secrets` check
- **WHEN** `plumbwell check secrets` is run on a commit holding a key
- **THEN** it exits 1
- **AND** the output says this check cannot be bypassed
