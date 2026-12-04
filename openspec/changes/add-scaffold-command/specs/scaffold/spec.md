# scaffold

## Purpose

Turning the template into a person's own running app with one command, whether a person or an agent runs it.

## ADDED Requirements

### Requirement: One command makes a running app

`npx create-plumbwell <name>` SHALL copy the template into a new folder named `<name>`, install its dependencies with npm, and make the first Git commit, so that the app runs with no further edit. When run by a person at a terminal it SHALL ask for what it was not given; when given flags it SHALL ask nothing. It SHALL keep the agent contract of the product specification, section 5.2. (FR-SCAF-001; spec 4.1, 5.1)

#### Scenario: An agent scaffolds with flags

- **GIVEN** a machine that has what is needed and an empty target
- **WHEN** `create-plumbwell my-app --json` is run with no terminal to prompt in
- **THEN** the folder holds the template, its dependencies are installed and there is one commit
- **AND** standard output is one JSON document with `status` `ok`, the folder's path and the next command to run
- **AND** the command exits 0 without asking anything

#### Scenario: A person scaffolds at a terminal

- **GIVEN** a terminal and no name given
- **WHEN** `create-plumbwell` is run
- **THEN** it asks for the app's name in plain words and then does the same work

#### Scenario: No name and no terminal to prompt in

- **GIVEN** no name given and standard input that is not a terminal
- **WHEN** the command is run
- **THEN** it exits 1 with a result naming the missing name and the form of the command to run
- **AND** it does not wait

#### Scenario: The target folder is not empty

- **GIVEN** a target folder that already holds files
- **WHEN** the command is run
- **THEN** it writes nothing, exits 1, and says in one sentence that the folder is in use and to choose another name

#### Scenario: The install fails

- **GIVEN** an install that fails, for example because the network is blocked
- **WHEN** the command is run
- **THEN** it exits 1 with one plain sentence saying what failed and the one thing to do next
- **AND** no stack trace is the message
- **AND** running the command again on the same folder finishes the work without copying twice

### Requirement: The machine is checked first, with plain fixes

Before copying anything the command SHALL check the Node version, that Git is installed, and that Git has a name and an email address to commit with. For each thing missing it SHALL give one plain sentence saying what is missing and how to fix it, with the install link where there is one. (FR-SCAF-002; spec 6.1)

#### Scenario: Node is too old

- **GIVEN** a Node version below the one the app needs
- **WHEN** the command is run
- **THEN** nothing is copied
- **AND** the result names the version found, the version needed and the link to install it

#### Scenario: Git has no identity

- **GIVEN** Git with no name or email address set
- **WHEN** the command is run with `--json` and no terminal to prompt in
- **THEN** it exits 10 with a human-action payload whose `say` tells the person the one thing to do, and whose `then` is the same command
- **AND** it does not invent an identity

#### Scenario: Several things are missing

- **GIVEN** a machine missing Git and with an old Node
- **WHEN** the command is run
- **THEN** every missing thing is in the result, and the message to the person gives the first one only
