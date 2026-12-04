# doctor

## Purpose

Working out what is true about an app, its machine and its services now, never from stored state, and saying the one thing to do next.

## ADDED Requirements

### Requirement: Doctor computes what is true

`plumbwell doctor` SHALL run its checks in dependency order and report each with an id, a plain label, a status of `ok`, `todo_auto`, `todo_human` or `warn`, and a next step. It SHALL compute every status when it runs and SHALL NOT read a status from a stored file. (spec 5.3, 5.4; decision record 0004)

#### Scenario: Everything is in order

- **GIVEN** an app where every registered check holds
- **WHEN** `plumbwell doctor --json` is run with no terminal to prompt in
- **THEN** standard output is one JSON document listing every check as `ok`
- **AND** the command exits 0

#### Scenario: A person must do something

- **GIVEN** an app where the first check that does not hold is `todo_human`
- **WHEN** `plumbwell doctor --json` is run
- **THEN** the command exits 10 and the document carries the human-action payload for that check

#### Scenario: A check depends on one that failed

- **GIVEN** a check whose dependency does not hold
- **WHEN** doctor runs
- **THEN** the dependent check is reported as not run, with the id of what it waits on
- **AND** it is never reported `ok`

#### Scenario: A check cannot find out

- **GIVEN** a check that cannot reach what it needs
- **WHEN** doctor runs
- **THEN** that check is reported `warn` with "not known" and what to try
- **AND** it is not reported `ok`

#### Scenario: Not inside a Plumbwell project

- **GIVEN** a folder that is not a Plumbwell app
- **WHEN** `plumbwell doctor` is run
- **THEN** it exits 1 and says in one plain sentence that this is not a Plumbwell app and what to run to make one

### Requirement: One next step

The result of `doctor` SHALL name a single next step: that of the first check in dependency order that is not `ok`. (spec 5.4, 5.5)

#### Scenario: Several things are not done

- **GIVEN** three checks that do not hold
- **WHEN** doctor runs
- **THEN** the result's next step is that of the earliest of them in dependency order, and only that one

### Requirement: A quick form and a single check

`plumbwell doctor --quick` SHALL skip every check that makes a network call and say which it skipped. `plumbwell doctor --only <id>` SHALL run that check and the checks it depends on. (spec 5.2, 5.5)

#### Scenario: The start of a session

- **GIVEN** an app with network checks registered
- **WHEN** `plumbwell doctor --json --quick` is run
- **THEN** no network call is made
- **AND** the skipped checks are listed as skipped, not as `ok`

#### Scenario: An id that does not exist

- **GIVEN** an id that is not in the registry
- **WHEN** `plumbwell doctor --only <id>` is run
- **THEN** it exits 1 and one plain sentence says the check is not known

### Requirement: State files hold no secret and no status

`.plumbwell/project.json` SHALL be committed and hold only identity that is not secret. `.plumbwell/local.json` SHALL be ignored by Git and hold only a per-machine cache. Neither SHALL be the source of a check's status. (spec 5.3)

#### Scenario: A state file is missing or broken

- **GIVEN** a `.plumbwell/local.json` that is missing or does not parse
- **WHEN** doctor runs
- **THEN** it runs as if the file were empty and does not fail

#### Scenario: The cache says done but it is not

- **GIVEN** a cached result saying a check passed, and a machine where it no longer holds
- **WHEN** doctor runs
- **THEN** the check is reported as it is now

### Requirement: The status skill shows doctor as a checklist

The `plumb-status` skill SHALL run `plumbwell doctor` and show its result as a checklist in plain words with the single next step. It SHALL hold no list of checks of its own. (FR-FLOW-002; spec 6.2)

#### Scenario: The person asks whether it is set up

- **GIVEN** a person who asks "is it set up?" or "what's next?"
- **WHEN** the agent loads `plumb-status`
- **THEN** it runs `plumbwell doctor --json` and shows each group's state and the one next step

#### Scenario: Doctor itself fails

- **GIVEN** `plumbwell doctor` exits 1
- **WHEN** the skill reads the result
- **THEN** it tells the person the plain sentence from the result and offers the technical details, never a stack trace as the answer
