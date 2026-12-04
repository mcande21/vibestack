# workflow-layer

## Purpose

How work is agreed, built and recorded in a generated app: OpenSpec for the documents, Superpowers for the conduct, both installed and pinned from the first day.

## ADDED Requirements

### Requirement: OpenSpec arrives installed, pinned and carrying the stack's rules

A generated app SHALL have OpenSpec initialised, its command pinned to an exact version in `package.json`, its skills in `.agents/skills/`, and an `openspec/config.yaml` that carries the stack's rules. (FR-FLOW-005; spec 7.2)

#### Scenario: A new app

- **GIVEN** an app just made from the template
- **WHEN** its OpenSpec files are validated
- **THEN** validation passes, `openspec/config.yaml` holds the stack's rules, and the OpenSpec skills are in `.agents/skills/`

#### Scenario: The pinned version is a range

- **GIVEN** a template whose `package.json` gives OpenSpec as a range
- **WHEN** the template is checked
- **THEN** the check fails and says the version must be exact

### Requirement: New behaviour is a change before it is code

A request for new behaviour SHALL become an OpenSpec change stating the behaviour, the data model, who can see and change each piece of data, and the screens, before any code is written. The agent SHALL then stop and ask for a yes in a short plain summary; the person SHALL NOT be required to read the change folder. A proposal without the access section SHALL NOT validate. (FR-FLOW-003; spec 4.2, 6.2)

#### Scenario: A feature is asked for

- **GIVEN** the person asks for a feature that stores data
- **WHEN** the agent follows the guide
- **THEN** it writes a change with the access rules for each table in plain words, summarises it in a few sentences, and writes no code until the person says yes

#### Scenario: A proposal with no access section

- **GIVEN** a change whose proposal does not say who can see and change the data
- **WHEN** it is validated
- **THEN** validation fails and names the missing section

#### Scenario: The person says what to change

- **GIVEN** a summarised change
- **WHEN** the person answers with a change and not a yes
- **THEN** the agent revises the change and asks again, still writing no code

### Requirement: Work is built from an approved change and archived when accepted

The agent SHALL build only from an approved change, one task at a time, ticking each as it is done, with the checks as the last tasks, and SHALL archive the change when the person accepts the result. (FR-FLOW-004; spec 4.2)

#### Scenario: A change is built

- **GIVEN** an approved change
- **WHEN** the agent builds it
- **THEN** each task is ticked as it is finished and the change is archived after the person accepts the result

#### Scenario: A task conflicts with the approved change

- **GIVEN** a task that cannot be done as the change says
- **WHEN** the agent reaches it
- **THEN** it stops, says why in plain words and asks, and does not build something else

### Requirement: Superpowers' skills are pinned and named first

Superpowers' skills SHALL be installed into `.agents/skills/` at a pinned commit, each recorded in `skills-lock.json` with its commit and a content hash, and the guide SHALL name `using-superpowers` as the first skill of every session. This SHALL work with no hook and in any agent that reads `AGENTS.md`. (FR-FLOW-011; spec 6.2, 7.2; decision record 0001)

#### Scenario: A new app

- **GIVEN** an app just made from the template
- **WHEN** `.agents/skills/` is compared with `skills-lock.json`
- **THEN** every Superpowers skill is present and matches its recorded hash

#### Scenario: A pinned skill was edited

- **GIVEN** a pinned skill whose content no longer matches its hash
- **WHEN** the template is checked
- **THEN** the check fails and names the skill

#### Scenario: Where the two tools overlap

- **GIVEN** a Superpowers skill that would write a plan to its own folder or ask for a failing test before every line
- **WHEN** the agent follows the guide
- **THEN** the plan goes in the change folder and testing follows the app's own rule

### Requirement: A small fix takes a short path

A small fix (a typo, a colour, a clear bug) SHALL need no proposal and no stop for approval, and SHALL still be recorded. When a fix turns out to change behaviour, data or access rules, the agent SHALL leave the short path and propose a change. (FR-FLOW-012; spec 6.2)

#### Scenario: A typo

- **GIVEN** the person asks for a typo to be fixed
- **WHEN** the agent follows the guide
- **THEN** it makes the fix with no proposal, and a record of it exists afterwards

#### Scenario: A fix that is not small

- **GIVEN** a fix that needs a new column or a changed access rule
- **WHEN** the agent sees this
- **THEN** it stops the short path and proposes a change

### Requirement: Each step is explained once

The first time each step of the process happens (a proposal, a task list, an archive), the agent SHALL say in one or two sentences what the step is, why it exists and where the file is. It SHALL NOT repeat the lesson, and SHALL NOT require the person to read the file. (FR-FLOW-013; spec 6.4)

#### Scenario: The first proposal

- **GIVEN** a person who has not seen a proposal before
- **WHEN** the agent writes one
- **THEN** it says in one or two sentences what it is, why, and where the file is

#### Scenario: The second proposal

- **GIVEN** a person who has had the lesson
- **WHEN** the agent writes another proposal, in this session or a later one
- **THEN** it does not explain again

#### Scenario: Whether the lesson was given cannot be known

- **GIVEN** a session that cannot tell whether the lesson was given before
- **WHEN** the step happens
- **THEN** the agent gives it once in a single sentence, and never blocks the work on it
