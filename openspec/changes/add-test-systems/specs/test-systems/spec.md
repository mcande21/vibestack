# test-systems

## Purpose

Where and how often the command loop runs on each operating system, and how what the commands assume about the outside tools is checked against the tools themselves, with no account.

## ADDED Requirements

### Requirement: The command loop runs on three operating systems, as often as ruled

Continuous integration SHALL run `pnpm test:commands` on Windows for every pull request that changes a file under `packages` or `templates`, and on Linux, Windows and macOS once a week and when started by hand. (spec 9.3, 12.2; owner's ruling D43, 7 December 2026)

#### Scenario: A pull request changes a command

- **GIVEN** a pull request that changes a file under `packages`
- **WHEN** continuous integration runs
- **THEN** the command loop runs on Linux and on Windows

#### Scenario: A pull request changes only documents

- **GIVEN** a pull request that changes only files under `docs`
- **WHEN** continuous integration runs
- **THEN** the command loop does not run on Windows or macOS

#### Scenario: The weekly run fails on one system

- **GIVEN** the weekly run
- **WHEN** the loop fails on macOS and passes on the others
- **THEN** the run is marked failed and names the system and the test

### Requirement: The loop means the same on every system

On Windows the stand-in programs SHALL be startable the way npm-installed tools are, and on every system a command that passes its time limit SHALL be ended together with every process it started. (spec 9.3; `docs/conventions.md`, section 4)

#### Scenario: A command hangs behind a stand-in on Windows

- **GIVEN** a command that started a stand-in program and then waits
- **WHEN** the time limit passes
- **THEN** no process from that test is left running, and the test fails

#### Scenario: A command run with no terminal on Windows

- **GIVEN** a built command and no terminal
- **WHEN** the loop runs it on Windows with `--json`
- **THEN** it exits 0, 1 or 10 with one JSON document, as on Linux

### Requirement: Our flags and the signed-out answers are checked against the real tools

`pnpm test:tools` SHALL install the pinned versions of the outside tools into a folder outside the repository, check that every flag in every recording appears in that tool's own help for the subcommand, and run the signed-out calls for real and compare exit code and shape with the recordings. It SHALL sign in to nothing. It SHALL NOT be part of `pnpm check`. (spec 12.2; `docs/conventions.md`, section 5; decision record 0012)

#### Scenario: A recording names a flag the tool does not have

- **GIVEN** a recording whose call passes a flag the pinned tool's help does not list
- **WHEN** `pnpm test:tools` is run
- **THEN** it fails and names the recording, the tool and the flag

#### Scenario: The tools cannot be installed

- **GIVEN** no network
- **WHEN** `pnpm test:tools` is run and the tools are not yet installed
- **THEN** it says in one plain sentence that the tools could not be installed, exits 1, and reports nothing as passed

#### Scenario: Run with no terminal

- **GIVEN** no terminal to prompt in
- **WHEN** `pnpm test:tools` is run
- **THEN** it asks nothing and exits 0 or 1

### Requirement: A recorded answer replaces a hand-written one only through the scrub

`pnpm test:tools --record` SHALL write each signed-out answer through the scrub, mark it as recorded with the tool's version and the date, and refuse to write a recording in which the leak gate still finds anything. (root guide, "Rules that do not bend"; `docs/conventions.md`, section 6)

#### Scenario: A tool prints the machine's user name

- **GIVEN** a real tool whose signed-out answer holds the home folder
- **WHEN** it is recorded
- **THEN** the file holds a placeholder in its place and is marked as recorded

#### Scenario: Something survives the scrub

- **GIVEN** an answer in which the gate still finds a token-shaped string after the scrub
- **WHEN** it is about to be written
- **THEN** nothing is written and the command exits 1, naming the kind of value and not the value
