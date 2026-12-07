# test-harness

## Purpose

How an agent working in this repository tries its work quickly, layer by layer, without slowing the check that runs before every commit: what that check may hold, the fixtures every layer shares, and the loop that runs the built commands as an agent runs them.

## ADDED Requirements

### Requirement: The check before every commit stays fast and self-contained

`pnpm check` SHALL hold only checks of files and unit tests of pure logic. It SHALL hold no test that reaches the network, needs an account, starts a process or opens a browser, and SHALL finish in under 20 seconds. Every other layer SHALL run from its own command. (spec 12.2; decision record 0012; owner's ruling D42, 7 December 2026)

#### Scenario: A test that starts a process is added

- **GIVEN** a test file named as a loop test
- **WHEN** `pnpm check` runs
- **THEN** it does not run that file, and `pnpm test:commands` does

#### Scenario: A change would slow the check

- **GIVEN** a change that would take `pnpm check` past 20 seconds
- **WHEN** it is proposed
- **THEN** the change says so and asks the owner before it is merged

### Requirement: Each layer has one command, named in the guides

Each layer of test in decision record 0012 SHALL be run by one command, and each directory guide's "Testing here" SHALL name the layers and commands that apply to that directory. A command for a layer that cannot run on this machine SHALL say in one plain sentence what is missing and exit 1. (spec 12.2; decision record 0012)

#### Scenario: An agent finishes work in a directory

- **GIVEN** an agent that has changed files in one working directory
- **WHEN** it reads that directory's guide
- **THEN** it finds the commands to run for that directory and what each proves

#### Scenario: The command loop is run before a build

- **GIVEN** a package that has not been built
- **WHEN** `pnpm test:commands` is run and its build step fails
- **THEN** it names the step that failed, exits 1, and reports no test as passed

### Requirement: The command loop runs the built commands as an agent runs them

`pnpm test:commands` SHALL build the packages, then run each built command with no terminal in two ways, input closed and input open but silent, under a time limit that ends it. For each run it SHALL assert that the command was not ended by the limit, that its exit code is 0, 1 or 10, and that with `--json` its standard output is one JSON document. (spec 5.2, 12.2; `docs/conventions.md`, section 4)

#### Scenario: A command with no terminal and input closed

- **GIVEN** a built command that needs an answer it was not given
- **WHEN** it is run with `--json` and its input closed
- **THEN** it exits 1 or 10 with one JSON document on standard output, and the test passes

#### Scenario: A command that prompts without checking for a terminal

- **GIVEN** a built command that waits for an answer
- **WHEN** it is run with its input open but silent
- **THEN** the time limit ends it and the test fails, naming the command

#### Scenario: A command that ends with an exit code outside the contract

- **GIVEN** a built command that ends with an exit code other than 0, 1 or 10
- **WHEN** the loop runs it
- **THEN** the test fails and shows the code

### Requirement: The packed package is installed and run by its installed name

`pnpm test:commands` SHALL pack each package, install the packed file with npm into an empty scratch app outside the repository, and run the command by the name npm installed, with no terminal. (spec 5.1, 12.2)

#### Scenario: A file the command needs is left out of the package

- **GIVEN** a package whose `files` list leaves out a file its code reads
- **WHEN** the packed package is installed and its command run
- **THEN** the test fails with the missing file's name

#### Scenario: The packed package works

- **GIVEN** a package that packs everything it needs
- **WHEN** it is installed in a scratch app and run by its installed name with `--version` and no terminal
- **THEN** it exits 0 and prints the version

### Requirement: A stand-in answers only from a recording

The fake at the boundary in unit tests and the stand-in programs of the command loop SHALL read the same recordings, one file for each situation, from one folder. A stand-in asked for something it has no recording of SHALL fail and say so; it SHALL NOT invent an answer. A recording SHALL say which tool and version it is for, its date, and whether it was recorded or written by hand. (spec 12.2; `docs/conventions.md`, sections 2 and 5; decision record 0012)

#### Scenario: A command asks a stand-in for something not recorded

- **GIVEN** a stand-in program and a recording that does not hold the arguments it is called with
- **WHEN** a command under test calls it
- **THEN** the stand-in exits 97 with "no recorded answer" and the arguments, and the test fails

#### Scenario: A unit test's code prompts or reaches the network

- **GIVEN** a fake at the boundary handed to code under a unit test
- **WHEN** that code asks a person a question or makes a web request the test did not supply
- **THEN** the fake throws and the test fails

#### Scenario: A recording without its header

- **GIVEN** a recording file with no tool, version, date or origin
- **WHEN** it is loaded
- **THEN** loading fails and names the file and what is missing

### Requirement: No secret in a test or a recording

No test, fixture or recording SHALL hold a key, a token, a project identifier, a person's name or an email address. A recording SHALL pass through one scrub before it is written, and a gate inside `pnpm check` SHALL re-read every recording and fail on anything the scrub would have replaced. (root guide, "Rules that do not bend"; `docs/conventions.md`, section 6)

#### Scenario: A recording holds an identifier

- **GIVEN** a recording in which a project identifier or an email address was left in
- **WHEN** `pnpm check` runs
- **THEN** it fails and names the file and the kind of value, without printing the value

#### Scenario: A recording is written

- **GIVEN** output from a tool that holds a home folder, an email address and a token-shaped string
- **WHEN** it passes through the scrub
- **THEN** each is replaced by a named placeholder and the rest of the output is unchanged

### Requirement: The shape of a command's JSON output is published and held

The shape of what `plumbwell` prints with `--json` SHALL be published as one JSON Schema file with a version number in its name, shipped inside the `plumbwell` package. A unit test SHALL check every result the command can produce against it, that each status goes with its exit code, and that the example in the product specification fits it. The exact `--help` text of each command SHALL be held as stored output. (spec 5.2; owner's rulings D44 and D45, 7 December 2026)

#### Scenario: A key in the output is renamed

- **GIVEN** a change that renames a key of the `--json` output
- **WHEN** `pnpm check` runs
- **THEN** the test against the published shape fails

#### Scenario: A sentence of help text is reworded

- **GIVEN** a change that rewords a line of `--help`
- **WHEN** the tests run in continuous integration
- **THEN** the stored output differs, the test fails, and the pull request shows the changed line

#### Scenario: Asked for JSON with no terminal

- **GIVEN** the built `plumbwell` command
- **WHEN** it is run with `--json` and no terminal
- **THEN** its standard output is one JSON document that fits the published shape
