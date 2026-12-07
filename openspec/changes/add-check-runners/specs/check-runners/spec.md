# check-runners

## Purpose

The points at which a generated app's checks run by themselves, whichever agent is working: before a commit, before a push, on GitHub and in the Vercel build. A failure at any of them blocks.

## ADDED Requirements

### Requirement: The checks run at a commit, a push, in continuous integration and in the Vercel build

In a generated app the checks SHALL run from Git hooks before a commit and before a push, in continuous integration on every push and pull request, and in the Vercel build before the app is built. A failed check SHALL block the commit, the push, the pull request's green state or the deploy, and SHALL print the check's fix message. (FR-METH-009; spec 11.2)

#### Scenario: A commit that breaks a rule

- **GIVEN** a staged migration that creates a table without Row Level Security
- **WHEN** the agent commits
- **THEN** the commit does not happen
- **AND** the output is the check's fix message

#### Scenario: A push with a type error

- **GIVEN** committed code with a type error
- **WHEN** the agent pushes
- **THEN** the push does not happen and the output names the first error in one plain sentence

#### Scenario: A hook was skipped

- **GIVEN** a commit made with the hooks skipped, holding a fault a check catches
- **WHEN** it is pushed to GitHub
- **THEN** continuous integration fails on that check
- **AND** the Vercel build of that commit fails before the app is built

#### Scenario: A clean change

- **GIVEN** a change that breaks no rule
- **WHEN** it is committed, pushed and deployed
- **THEN** nothing blocks, and the commit hook adds no more than a few seconds

### Requirement: The hooks are on in every clone

The Git hooks SHALL be committed files, switched on by installing the app's packages, with no step for a person to remember. They SHALL do nothing, quietly, where there is no Git repository and in the Vercel build. `plumbwell hook` SHALL report whether the hooks are on. (FR-METH-009 refers; spec 7.1; `docs/research/hooks.md`)

#### Scenario: A fresh clone

- **GIVEN** the app's repository cloned to a new machine
- **WHEN** its packages are installed
- **THEN** the next commit runs the checks

#### Scenario: Installing where there is no repository

- **GIVEN** a folder that is not a Git repository
- **WHEN** the app's packages are installed
- **THEN** the install succeeds and prints nothing about hooks

#### Scenario: The hooks are off

- **GIVEN** a clone where the hooks were not switched on
- **WHEN** `plumbwell hook status --json` is run with no terminal to prompt in
- **THEN** it exits 1 with one JSON document saying the hooks are off and the command that switches them on

### Requirement: One command decides what runs at each point

Every hook file and the continuous-integration file SHALL call `plumbwell hook <event>` or `plumbwell check` and hold no rule of their own. (decision record 0003; spec 11.2)

#### Scenario: An unknown event

- **GIVEN** a hook file that calls `plumbwell hook` with an event that does not exist
- **WHEN** it runs
- **THEN** it exits 1 and says the event is not known, so that a mistyped hook never passes silently

#### Scenario: Access-rule tests at a commit and before a merge

- **GIVEN** an app with access-rule tests
- **WHEN** a commit is made
- **THEN** the tests run in an in-process Postgres, needing no account, no network and no Docker
- **AND** before a merge they also run through the app's own client against the development project
