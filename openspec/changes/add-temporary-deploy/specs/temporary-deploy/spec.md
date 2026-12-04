# temporary-deploy

## Purpose

The person's own app live at an address in the first minutes, before any account exists, so that the chores of set-up come after a reward.

## ADDED Requirements

### Requirement: A temporary address with no account

After scaffolding, Plumbwell SHALL deploy the app to a temporary address that needs no account or sign-in, and give the person that address with a plain statement that it is temporary. The link that claims the deployment SHALL be treated as a secret: it SHALL NOT appear in a message, a log or the JSON document, and SHALL NOT be committed. Where the deploy cannot be made, the command SHALL say so in one sentence and let the journey continue. (FR-SCAF-010; spec 4.1, 9.2)

#### Scenario: The app goes live

- **GIVEN** a freshly scaffolded app and no Vercel account signed in
- **WHEN** the temporary deploy is run with `--json` and no terminal to prompt in
- **THEN** standard output is one JSON document with `status` `ok` and the live address
- **AND** nobody was asked to sign in or create anything

#### Scenario: The claim link is not shown

- **GIVEN** a temporary deploy that succeeded
- **WHEN** its output on both streams and its JSON document are read
- **THEN** the claim link is in none of them
- **AND** it is in no file that Git tracks

#### Scenario: The deploy cannot be made here

- **GIVEN** a place where a temporary deploy is not available, such as a folder already linked to a project or a blocked network
- **WHEN** the step is run
- **THEN** the result says in one plain sentence that the preview address was skipped and that set-up comes next
- **AND** scaffolding is still reported as done
- **AND** no stack trace is the message

#### Scenario: The person is told it is temporary

- **GIVEN** a temporary deploy that succeeded
- **WHEN** the result is given to the person
- **THEN** it says the address will stop working unless set-up is finished
