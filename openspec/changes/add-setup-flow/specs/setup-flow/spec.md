# setup-flow

## Purpose

How `plumbwell setup` takes an app from scaffolded to fully set up: a list of steps that checks before it acts, stops for a person with one action, and carries on from where it stopped, on any machine and in any agent.

## ADDED Requirements

### Requirement: Set-up runs end to end and resumes

`plumbwell setup` SHALL run its steps in order to set up GitHub, Supabase and Vercel end to end. Each step SHALL first check whether it is already satisfied and skip itself if so. After an interruption, `plumbwell setup --resume` SHALL carry on from the first step that is not satisfied, in a new session, on another machine or in another agent. (FR-SCAF-004; spec 8.1)

#### Scenario: Everything is already done

- **GIVEN** an app whose every step is satisfied
- **WHEN** `plumbwell setup` is run
- **THEN** it changes nothing and exits 0 saying set-up is complete

#### Scenario: Resumed after an interruption

- **GIVEN** set-up stopped at a step that needed a person, and the person has done it
- **WHEN** `plumbwell setup --resume` is run
- **THEN** earlier steps are found satisfied and skipped
- **AND** set-up carries on from the step it stopped at

#### Scenario: Resumed on another machine

- **GIVEN** a clone of the repository on a machine with no `.plumbwell/local.json`
- **WHEN** `plumbwell setup --resume` is run
- **THEN** each step is checked live and set-up carries on from the first that is not satisfied
- **AND** nothing that already exists is created again

#### Scenario: A step fails

- **GIVEN** a step whose work fails
- **WHEN** set-up reaches it
- **THEN** set-up stops, exits 1 and says in one plain sentence what happened and the one thing to do next
- **AND** the steps already done are left as they are

### Requirement: A step that needs a person stops with one action

When a step needs something only a person can do, set-up SHALL exit 10 with the human-action payload naming one action, its link where there is one, the command to run afterwards and the command that checks the step. Set-up SHALL NOT create an account, accept terms, enter payment details or work around a human check for the person. (spec 5.2, 11.1)

#### Scenario: A sign-in is missing

- **GIVEN** a step that needs the person to be signed in to a service, and they are not
- **WHEN** set-up reaches it
- **THEN** it exits 10 with a payload whose `then` is `plumbwell setup --resume`
- **AND** nothing is done on the person's behalf at the service

#### Scenario: No terminal to prompt in

- **GIVEN** a step that needs an answer, and standard input that is not a terminal
- **WHEN** set-up reaches it
- **THEN** it exits 10 with a payload that says what is needed and how to give it as a flag
- **AND** it does not wait

### Requirement: Nothing outside the machine changes without a yes

Before a step changes anything outside the machine, set-up SHALL print the plan of what it will create or change. Without `--yes` it SHALL change nothing. Set-up SHALL have no step that deletes a cloud project or drops data. (conventions, section 4; spec 11.1)

#### Scenario: Run without --yes

- **GIVEN** steps that would create something at a service
- **WHEN** `plumbwell setup` is run without `--yes`
- **THEN** it prints the plan and creates nothing

#### Scenario: Something of that name already exists

- **GIVEN** a resource that a step would create is found to exist already and belong to this app
- **WHEN** the step runs
- **THEN** it uses what exists and creates no second one

### Requirement: Only non-secret identity is kept in the repository

Set-up SHALL write the identity of what it made that is not secret to `.plumbwell/project.json`, which is committed, and the resume point to `.plumbwell/local.json`, which is not. It SHALL NOT store whether a sign-in holds, whether settings are complete or whether a project is healthy; those are checked each time. No secret SHALL be written to either file. (spec 5.3; decision record 0004)

#### Scenario: The resume point is out of date

- **GIVEN** `.plumbwell/local.json` says set-up stopped at a step that has since been satisfied
- **WHEN** `plumbwell setup --resume` is run
- **THEN** the live check wins and the step is skipped

#### Scenario: A state file is damaged

- **GIVEN** `.plumbwell/project.json` cannot be read as what it should be
- **WHEN** set-up starts
- **THEN** it exits 1 saying which file is damaged and the one thing to do, and guesses nothing

### Requirement: Set-up works from a cloud agent

Every step SHALL have a form that works where the person has no terminal of their own and the agent's machine has no browser: a sign-in by a link the person opens on their own device, and a secret placed where the agent's environment keeps secrets. In that form set-up SHALL never ask the person to type into a terminal. (FR-SCAF-014; spec 9.2; decision record 0011)

#### Scenario: A sign-in from a cloud agent

- **GIVEN** set-up runs in a cloud agent and a service needs a sign-in
- **WHEN** set-up reaches that step
- **THEN** the payload carries a link for the person to open on their own device
- **AND** no browser is opened on the agent's machine

#### Scenario: A service's tool has no sign-in by link

- **GIVEN** a cloud agent and a tool that can only be signed in to with a token
- **WHEN** set-up reaches that step
- **THEN** the payload names the token, says what it is for and asks that it be kept where the environment keeps secrets
- **AND** it does not ask for the token in the terminal or in chat

#### Scenario: A host is blocked

- **GIVEN** a cloud agent whose network does not allow a host a step needs
- **WHEN** the step runs
- **THEN** set-up exits 10 naming the host and saying that it must be allowed in the environment's network settings
