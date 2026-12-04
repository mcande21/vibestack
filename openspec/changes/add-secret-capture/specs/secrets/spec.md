# secrets

## Purpose

Naming the secrets an app needs, checking that each is present and well formed without ever reading it out, and giving the two fallbacks for getting one in when the agent's environment has no place for it.

## ADDED Requirements

### Requirement: Secrets are named, checked and never read out

Plumbwell SHALL name each secret an app needs and what it is for, direct that it be kept where the agent's environment keeps secrets, and check that it is present and well formed without printing it. On a local machine with no better place, `plumbwell secret set <NAME>` SHALL ask with hidden input and print only a masked confirmation. (FR-CONC-002; spec 6.3; decision records 0010 and 0011)

#### Scenario: A needed secret is missing

- **GIVEN** an app that needs a secret that is not present
- **WHEN** the check runs with `--json`
- **THEN** the result is a human-action payload naming the secret, what it is for and where to get it
- **AND** `say` tells the agent to keep it where its environment keeps secrets, and names no agent or agent's feature

#### Scenario: The wrong kind of key

- **GIVEN** a publishable key placed where a secret key belongs, or a legacy Supabase key
- **WHEN** the check runs
- **THEN** the message says which kind was found and which is needed
- **AND** no part of the value is printed beyond a masked form

#### Scenario: A hidden prompt on a local machine

- **GIVEN** a terminal and a name in the registry
- **WHEN** `plumbwell secret set <NAME>` is run and a well-formed value is typed
- **THEN** the typing is not shown, the value is written to the app's local settings file that Git ignores, and only a masked confirmation is printed

#### Scenario: No terminal to prompt in

- **GIVEN** standard input that is not a terminal
- **WHEN** `plumbwell secret set <NAME> --json` is run
- **THEN** it exits 10 with a payload saying where the secret should be kept instead
- **AND** it does not wait and does not accept the value as an argument

#### Scenario: A name that is not a secret Plumbwell knows

- **GIVEN** a name that is not in the registry
- **WHEN** `plumbwell secret set <NAME>` is run
- **THEN** it exits 1 and one plain sentence says the name is not known

#### Scenario: The settings file is not ignored by Git

- **GIVEN** a local settings file that Git would track
- **WHEN** `plumbwell secret set <NAME>` is run
- **THEN** it writes nothing, exits 1, and says what must be fixed first

### Requirement: A key pasted into chat is handled once and plainly

When a person pastes a key into chat, the shipped wording SHALL have the agent store it where it belongs, never repeat it, and tell the person once that the key is now in their chat history and how to replace it. (FR-CONC-003; spec 6.3)

#### Scenario: A key is pasted

- **GIVEN** a person who pastes a key into chat
- **WHEN** the agent follows the shipped wording
- **THEN** the key is stored through a command that does not print it
- **AND** the agent's reply does not contain the key
- **AND** the person is told once where the key now is and how to replace it

#### Scenario: The pasted value is not a well-formed key

- **GIVEN** a pasted value of the wrong shape for the secret asked for
- **WHEN** it is stored
- **THEN** it is refused with the specific message for that mistake, and the person is still told that what they pasted is in their chat history

#### Scenario: A second key in the same session

- **GIVEN** the person has been told once
- **WHEN** they paste another key
- **THEN** it is stored the same way and the lesson is not repeated in full
