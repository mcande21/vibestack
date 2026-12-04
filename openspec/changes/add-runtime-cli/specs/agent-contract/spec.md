# agent-contract

## Purpose

What every `plumbwell` command promises to the agent that runs it, so that one description in the agent's guide and one renderer in the concierge are true of all of them.

## ADDED Requirements

### Requirement: One JSON document with --json

Every `plumbwell` command SHALL accept `--json`. With it, the command SHALL print exactly one JSON document on standard output and send progress written for people to standard error. Keys SHALL be snake_case. (spec 5.2; conventions, sections 1 and 4)

#### Scenario: A command run with --json

- **GIVEN** any `plumbwell` command
- **WHEN** it is run with `--json`
- **THEN** standard output parses as one JSON document with a `status` key
- **AND** nothing else is on standard output

#### Scenario: A command fails with --json

- **GIVEN** a command that cannot do what it was asked
- **WHEN** it is run with `--json`
- **THEN** standard output is one JSON document whose `status` is `failed` and whose `say` is one plain sentence
- **AND** no stack trace is printed

### Requirement: Three exit codes

A `plumbwell` command SHALL exit 0 when what it promised is true, 1 when it failed, and 10 when a person must do something before it can go on. It SHALL use no other exit code for its own results. (spec 5.2)

#### Scenario: An unknown command

- **GIVEN** a subcommand that is not in the registry
- **WHEN** `plumbwell` is run with it
- **THEN** it exits 1
- **AND** says in one sentence that the command is not known and that `plumbwell --help` lists the commands

### Requirement: The human-action payload

When a command exits 10 it SHALL give a payload with `status` set to `human_action_required`, the `step` it stopped at, `say` (what to tell the person, one action), `url` where there is a link, `then` (the command to run afterwards) and `verify` (the command that checks the person's step). (spec 5.2)

#### Scenario: A person must do something

- **GIVEN** a step only a person can do
- **WHEN** the command reaches it with `--json`
- **THEN** it exits 10 and prints the payload with every key above that applies

#### Scenario: A payload with a field missing

- **GIVEN** code that builds a payload with no `say` or no `then`
- **WHEN** the payload is made
- **THEN** the build of the payload fails as a bug, and the command exits 1 without printing a half-made payload

### Requirement: Never wait for an answer that cannot come

A command that needs an answer SHALL ask only when it has a terminal to prompt in. With none, it SHALL exit with a result that says what it needs. (spec 5.2)

#### Scenario: A run with no terminal to prompt in

- **GIVEN** a command that needs an answer and standard input that is not a terminal
- **WHEN** it is run
- **THEN** it exits 10 or 1 with a result naming what is needed
- **AND** it does not wait

### Requirement: Nothing printed shows a secret

Everything a command prints, on either stream and in either form, SHALL pass through one function that replaces the value of a setting whose name ends `_KEY`, `_SECRET`, `_TOKEN` or `_PASSWORD` with a masked form. (spec 11; conventions, section 6)

#### Scenario: A secret reaches a message

- **GIVEN** a message that includes the value of a setting named as a secret
- **WHEN** it is printed
- **THEN** the value is masked in the output

#### Scenario: A secret reaches the JSON document

- **GIVEN** a result object holding the value of a setting named as a secret
- **WHEN** it is printed with `--json`
- **THEN** the value is masked in the document
