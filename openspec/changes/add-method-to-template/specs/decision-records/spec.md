# decision-records

## Purpose

The reasons behind a generated app's costly choices, kept in the app so that the person can read why it is built this way and the next agent does not undo a choice made on purpose.

## ADDED Requirements

### Requirement: A generated app starts with its first decision records

A generated app SHALL have `docs/decisions/` with a list, a format and its first four records, each giving its reason in a few plain paragraphs. The app's guide SHALL tell the agent to read the list before planning and to add a record, in the same change, when that change makes a choice that is costly to reverse. (FR-METH-002; spec 7.6)

#### Scenario: A new app

- **GIVEN** an app just scaffolded
- **WHEN** `docs/decisions/` is listed
- **THEN** it holds the list and four records: why this stack, why the browser reaches data only through the server, why changes go through OpenSpec, and why two databases from the first day

#### Scenario: A change makes a costly choice

- **GIVEN** an agent building a change that chooses a payment service
- **WHEN** it follows the app's guide
- **THEN** the change adds a record with the choice and its reason, and a line in the list

#### Scenario: A record that is not in the list

- **GIVEN** a record file in `docs/decisions/` with no line in the list
- **WHEN** `plumbwell guides check` is run
- **THEN** it exits 1 and names the record and the list it is missing from
