# design-checks

## Purpose

The checks that hold a generated app to its stated look, run with the other checks and reported in the same form.

## ADDED Requirements

### Requirement: Three design checks that report like the others

A generated app SHALL have three `plumbwell check` subcommands for design: `DESIGN.md` is well formed with colours that meet contrast, the pinned detector on the source files, and the detector on the rendered pages. Each SHALL run with the other checks and report a failure in the form every check uses, and as data with `--json`. (FR-UI-006; spec 7.5)

#### Scenario: A raw colour in a component

- **GIVEN** a component that uses a raw colour where a token exists
- **WHEN** the source check is run
- **THEN** it exits 1 and names the rule, the file and line, the fault and the token to use

#### Scenario: A colour pair fails contrast

- **GIVEN** a `DESIGN.md` whose text and background colours do not meet contrast
- **WHEN** the design-file check is run with `--json`
- **THEN** it exits 1 with one JSON document naming the two tokens and the contrast found

#### Scenario: A clean app

- **GIVEN** a fresh generated app
- **WHEN** the three checks are run
- **THEN** each exits 0

#### Scenario: A run with no terminal to prompt in

- **GIVEN** standard input that is not a terminal
- **WHEN** any of the three checks is run
- **THEN** it finishes with a result and does not wait

### Requirement: The rendered check is skipped where it cannot run, and says so

The rendered check SHALL run only where a browser exists and the app can be started. Where it cannot run it SHALL exit 0 with a result that says it was skipped and why. It SHALL NOT be reported as passed. (spec 7.5)

#### Scenario: No browser

- **GIVEN** a machine with no browser
- **WHEN** the rendered check is run with `--json`
- **THEN** it exits 0 and its document says the check was skipped because there is no browser

#### Scenario: The app will not start

- **GIVEN** an app that fails to start
- **WHEN** the rendered check is run
- **THEN** it exits 1 and says in one plain sentence that the app did not start

### Requirement: Rules block or advise, one by one

Each detector rule SHALL be listed as blocking or advising. A finding of an advising rule SHALL be reported and SHALL NOT fail the check. (spec 7.5)

#### Scenario: An advising rule fires

- **GIVEN** a page with a fault only an advising rule finds
- **WHEN** the source check is run
- **THEN** it exits 0 and reports the finding as advice

#### Scenario: A rule the list does not name

- **GIVEN** a detector finding whose rule is not in the list
- **WHEN** the check is run
- **THEN** the finding is treated as advice and the check says the rule is not yet listed

### Requirement: The adopted tools are pinned, with telemetry off

A generated app SHALL carry the detector at an exact version and the adopted design skills at a commit recorded in `skills-lock.json`. The detector's telemetry SHALL be off. The checks SHALL need no account, no key and no model. (spec 7.2)

#### Scenario: The detector is run

- **GIVEN** a generated app with no network
- **WHEN** the source check is run
- **THEN** it completes, and nothing is sent anywhere

#### Scenario: The detector is missing

- **GIVEN** an app whose dependencies are not installed
- **WHEN** a design check is run
- **THEN** it exits 1 and says to install the app's dependencies

### Requirement: plumb-ui says what the adopted tools cannot know

The `plumb-ui` skill SHALL tell the agent to use the theme tokens and the primitives, where a component goes, and which adopted design tool to use when. It SHALL NOT restate the adopted skills and SHALL NOT name any one agent's feature. (spec 7.2; decision record 0011)

#### Scenario: The agent builds a screen

- **GIVEN** an agent asked for a new screen
- **WHEN** it loads `plumb-ui`
- **THEN** it is sent to `DESIGN.md`, the primitives, the worked form and list, and the design checks to run before it says the work is done

#### Scenario: A primitive is missing

- **GIVEN** a screen that needs a primitive the app does not have
- **WHEN** the agent follows `plumb-ui`
- **THEN** it adds the primitive with the shadcn command, and does not write its own
