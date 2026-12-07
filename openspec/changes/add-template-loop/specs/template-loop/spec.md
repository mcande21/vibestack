# template-loop

## Purpose

How an agent working on the template tries it in seconds where it sits, with no Docker, no account and no setting, and when the slower proof of a fresh copy runs.

## ADDED Requirements

### Requirement: The template is checked in place by one command

`pnpm test:template` SHALL run, in `templates/default` where it sits, the template's own type-check, lint, unit tests, access-rule tests and build, in that order, with every Supabase and public setting removed from the environment. It SHALL print each step's name and time, stop at the first step that fails, name it, and exit 1. It SHALL NOT be part of `pnpm check`. (spec 7.4, 12.2; owner's rulings D25 and D42, 7 December 2026)

#### Scenario: Every step passes

- **GIVEN** the template installed in place
- **WHEN** `pnpm test:template` is run
- **THEN** it prints five steps with their times and exits 0

#### Scenario: An access rule has a hole

- **GIVEN** a migration that lets a member change their own role
- **WHEN** `pnpm test:template` is run
- **THEN** the access-rule step fails, the command names that step, and it exits 1

#### Scenario: Run with no terminal

- **GIVEN** no terminal to prompt in
- **WHEN** `pnpm test:template` is run
- **THEN** it asks nothing and exits 0 or 1

### Requirement: The install happens only when it is needed

`pnpm test:template` SHALL install the template's packages with npm when they are missing or older than the template's lock file, and SHALL otherwise not install. When an install is needed and cannot be done, it SHALL say so in one plain sentence and exit 1 without running any step. (spec 12.2; decision record 0012)

#### Scenario: A second run in one session

- **GIVEN** the template installed and its lock file unchanged
- **WHEN** `pnpm test:template` is run again
- **THEN** it does not install

#### Scenario: No network for a needed install

- **GIVEN** no installed packages and no network
- **WHEN** `pnpm test:template` is run
- **THEN** it says the template's packages could not be installed and what to do, exits 1, and reports no step as passed

### Requirement: Running in place leaves nothing for Git

What `pnpm test:template` writes inside `templates/default` SHALL be ignored by Git, and the scratch-app maker SHALL treat the in-place `node_modules` as read-only. (spec 7.1; `docs/conventions.md`, section 3)

#### Scenario: After a run

- **GIVEN** a clean working tree
- **WHEN** `pnpm test:template` has run
- **THEN** `git status` shows no new or changed file

#### Scenario: A test writes into the shared packages

- **GIVEN** a scratch app whose `node_modules` is linked to the template's
- **WHEN** a test asks the maker for a copy it may write to
- **THEN** the maker refuses the link and says a real install is needed

### Requirement: A fresh copy is proved before a merge

Continuous integration SHALL run `pnpm template:check` on every pull request that changes a file under `templates` or `packages/create-plumbwell`. (spec 12.2, "Template")

#### Scenario: A pull request touches the template

- **GIVEN** a pull request that changes a file under `templates`
- **WHEN** continuous integration runs
- **THEN** the fresh-copy check runs and the pull request cannot merge while it fails

#### Scenario: A pull request touches only documents

- **GIVEN** a pull request that changes only files under `docs`
- **WHEN** continuous integration runs
- **THEN** the fresh-copy check does not run
