# library

## Purpose

The practices and services a growing app adds after its first day: what an entry is, how it reaches an app, and the path every service connection follows.

## ADDED Requirements

### Requirement: An entry is an Agent Skill with a fixed shape

A library entry SHALL be an Agent Skill in a folder named for the practice. Its description SHALL say when a person needs it, in their words. Its body SHALL tell the agent how to apply it to a Plumbwell app as an OpenSpec change: what to propose, what to add, how to check it worked and how to undo it. Its `references` SHALL explain the practice in plain language and say what it costs, with the address of the current pricing page and no figure from memory. (spec 7.5)

#### Scenario: A well-formed entry

- **GIVEN** an entry with a `SKILL.md`, a reference file and the sections above
- **WHEN** this repository's check of the library is run
- **THEN** it passes

#### Scenario: An entry with no way to undo it

- **GIVEN** an entry whose body does not say how to undo it
- **WHEN** the check is run
- **THEN** it prints one line naming the entry and the missing part, and exits non-zero

### Requirement: An entry is added on request, as a change

Entries SHALL NOT be installed into a new app. An entry SHALL be fetched with the `skills` installer, recorded in `skills-lock.json`, and applied through an OpenSpec change that the person approves before any code is written. A generated app's guide SHALL say that the library exists and how to look in it. (spec 7.5)

#### Scenario: A person asks for something the library has

- **GIVEN** a generated app and a person who says "send emails"
- **WHEN** the agent follows the app's guide
- **THEN** it fetches the entry, proposes a change from it, and stops for a yes

#### Scenario: The person says no

- **GIVEN** a proposed change from an entry
- **WHEN** the person refuses it
- **THEN** no code is written and no account or key is asked for

#### Scenario: The entry cannot be fetched

- **GIVEN** no network, or an entry that does not exist
- **WHEN** the agent tries to fetch it
- **THEN** it tells the person in one plain sentence that it could not get it and what to do next, and does not improvise the practice from memory

### Requirement: Connecting a service follows one path

When an entry needs an outside service, the agent SHALL: write the change; give the link to the exact page and say which key to copy; have the key stored where it is safe, never asking for it in chat; have it written for each environment; and verify it with a harmless call before going on. `plumbwell` SHALL provide the verifying step as a command with the agent contract. From the request to a verified call the person SHALL have at most three things to do. (FR-CONC-004; spec 4.4, 6.3, 14)

#### Scenario: A key is connected

- **GIVEN** an approved change that needs a service's key
- **WHEN** the person stores the key the way they were told
- **THEN** the key is written for each environment, a harmless call succeeds, and the agent continues

#### Scenario: The wrong key

- **GIVEN** a stored key of the wrong kind, such as a live key where a test key was asked for
- **WHEN** the verifying command is run with `--json`
- **THEN** it exits 10 with a payload that says which key is needed and gives the link again
- **AND** the key's value is not printed

#### Scenario: The key is not there yet

- **GIVEN** a verifying command run with no terminal to prompt in, before the person has stored the key
- **WHEN** it is run
- **THEN** it exits 10 with the human-action payload and does not wait

#### Scenario: The service refuses the call

- **GIVEN** a well-formed key the service rejects
- **WHEN** the verifying command is run
- **THEN** it exits 1 and says in one plain sentence that the service did not accept the key, with no stack trace

#### Scenario: A service that costs money

- **GIVEN** an entry whose service needs a paid plan or a new account
- **WHEN** the agent proposes the change
- **THEN** the proposal says so first, with the address of the current pricing page
- **AND** the agent does not create the account or enter payment details for the person
