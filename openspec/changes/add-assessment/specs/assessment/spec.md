# assessment

## Purpose

Learning where the agent is before anything is created, so that the agent takes the right path and nothing is written over someone's unrelated work.

## ADDED Requirements

### Requirement: The assessment reports where the agent is

`create-plumbwell --assess` SHALL report, without changing anything, whether it runs in a cloud agent or on a local machine, what kind of place it is in, which needed tools are installed and which services are signed in, and SHALL name one recommended next step. (FR-SCAF-013; spec 5.5)

#### Scenario: An empty repository in a cloud agent

- **GIVEN** a cloud agent opened in a repository with no files of its own
- **WHEN** `create-plumbwell --assess --json` is run with no terminal to prompt in
- **THEN** standard output is one JSON document saying the place is cloud and an empty repository
- **AND** the recommended step is to scaffold here
- **AND** no file is created or changed

#### Scenario: A Plumbwell app

- **GIVEN** a folder that holds a Plumbwell app
- **WHEN** the assessment is run
- **THEN** it says so and recommends `plumbwell doctor`

#### Scenario: Unrelated work

- **GIVEN** a repository that holds someone's unrelated project
- **WHEN** the assessment is run
- **THEN** it says the place holds other work and recommends a new folder or a new repository
- **AND** it does not recommend scaffolding here

#### Scenario: No repository where one is needed

- **GIVEN** a cloud agent with no repository
- **WHEN** the assessment is run
- **THEN** the result gives the one step that gets the person a repository to open

#### Scenario: Something cannot be known

- **GIVEN** a sign-in whose state cannot be read, for example because the network is blocked
- **WHEN** the assessment is run
- **THEN** that item is reported as not known, never as signed in
- **AND** the command still exits 0 with the rest of the report

#### Scenario: Output names no agent

- **GIVEN** any place the assessment runs
- **WHEN** it prints its report and its recommended step
- **THEN** the text says cloud or local and names no one agent or its features

### Requirement: Nothing is scaffolded over unrelated work

`create-plumbwell` SHALL refuse to scaffold into a place that holds unrelated work, whether or not the assessment was run first, and SHALL say what to do instead. (spec 5.5, the table of findings)

#### Scenario: Scaffolding over unrelated work is refused

- **GIVEN** a folder with unrelated work and no assessment run first
- **WHEN** `create-plumbwell --here` is run
- **THEN** nothing is written, the command exits 1, and one plain sentence says why and what to do instead

#### Scenario: An empty repository is not refused

- **GIVEN** a repository holding only Git's own folder, a licence or a readme
- **WHEN** `create-plumbwell --here` is run
- **THEN** it scaffolds
