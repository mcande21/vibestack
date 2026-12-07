# agent-hooks

## Purpose

Thin adapters that make each supported agent's own hooks call Plumbwell's commands sooner than a commit would, and a guard that stops a destructive command until the person has said yes.

## ADDED Requirements

### Requirement: Hooks for each supported agent ship by default and add no rule of their own

A generated app SHALL carry a hook file for each supported agent by default. Each SHALL only call the same `plumbwell` commands the Git hooks and the guide call. Every rule a hook carries SHALL also hold in an agent that has no hooks, through the guide, the Git hooks and the build. (FR-METH-010; spec 11.2; decision record 0001)

#### Scenario: A new app

- **GIVEN** an app just scaffolded
- **WHEN** its files are listed
- **THEN** it holds a hook file for each supported agent
- **AND** each file's commands are calls to `plumbwell` and nothing else

#### Scenario: An agent with no hooks

- **GIVEN** an agent that reads the guide and has no hook support
- **WHEN** it commits a table without Row Level Security
- **THEN** the commit is refused by the Git hook with the same fix message

#### Scenario: A fault straight after an edit

- **GIVEN** an agent whose hooks are on
- **WHEN** it saves a browser file that imports the server's database client
- **THEN** the agent is given the boundary check's fix message at once, as advice
- **AND** the edit is not undone

#### Scenario: The command behind a hook fails to start

- **GIVEN** a hook that calls `plumbwell` where the app's packages are not installed
- **WHEN** the hook fires
- **THEN** the agent's work is not blocked by the missing command
- **AND** the output says in one sentence to install the app's packages

#### Scenario: Two agents' hook files fire for one edit

- **GIVEN** an agent that loads its own hook file and another agent's
- **WHEN** one edit sets both off
- **THEN** the check's result is the same as if it had run once
- **AND** a fault blocks with the exit code every supported agent treats as a block

### Requirement: The session starts from what is true

Where an agent can run a command by itself when a session starts, the shipped hook SHALL run `plumbwell doctor --json --quick` and give the result to the agent. (spec 5.5)

#### Scenario: A session starts

- **GIVEN** an agent whose hooks are on
- **WHEN** a session starts with no terminal to prompt in
- **THEN** the agent receives doctor's result, with its one next step, before its first action
- **AND** the hook adds well under a second

### Requirement: A destructive command is stopped until the person says yes

Before an agent runs a command that would delete data, a table, a cloud project or the repository's history, the hook SHALL stop the command and tell the agent to ask the person in plain words what would be lost. The command SHALL run only after the person has said yes to that command. (spec 11.1, 11.2; owner's decision, 4 December 2026)

#### Scenario: A command that drops a table

- **GIVEN** an agent about to run SQL that drops a table
- **WHEN** the hook fires
- **THEN** the command does not run
- **AND** the agent is told to ask the person, naming the table and that its data would be lost

#### Scenario: An ordinary command

- **GIVEN** an agent about to run the app's tests
- **WHEN** the hook fires
- **THEN** the command runs and nothing is printed

### Requirement: The agent is sent back at most once

When an agent is about to say its work is done and the checks have not run since its last edit, the hook SHALL remind it once in that turn and SHALL NOT remind it again. (spec 11.2; `docs/research/hooks.md`, section 4)

#### Scenario: Checks not run

- **GIVEN** an agent that edited files and ran no check
- **WHEN** it is about to stop
- **THEN** it is told once to run `plumbwell check`
- **AND** if it stops again without running them, the hook does nothing
