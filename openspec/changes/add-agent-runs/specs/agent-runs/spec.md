# agent-runs

## Purpose

How an agent is run with no person present on the guide and skills Plumbwell ships, what is scored and how, and what a run may do and spend.

## ADDED Requirements

### Requirement: An agent runs only with a key, a cap and a clean folder

`pnpm test:agents` SHALL start an agent only when a key for it is configured and a spending cap is set. Each run SHALL happen in a folder made new for it outside the repository, holding only what the case puts there, with a limit on turns, time and spend. With no key it SHALL say which setting is missing and exit 1. It SHALL NOT be part of `pnpm check`. (spec 12.2; owner's ruling D47, 7 December 2026; decision record 0012)

#### Scenario: No key on this machine

- **GIVEN** a machine with no key for any agent
- **WHEN** `pnpm test:agents` is run with no terminal
- **THEN** it names the missing setting in one plain sentence, starts no agent, exits 1, and asks nothing

#### Scenario: A run reaches its cap

- **GIVEN** a run that reaches its limit of spend, turns or time
- **WHEN** the limit is met
- **THEN** the run is ended, recorded as "over its limit", and no further run of that case starts

#### Scenario: A run leaves the folder

- **GIVEN** a case that passes
- **WHEN** the run ends
- **THEN** the folder is removed and nothing was written inside the repository

### Requirement: Every agent's run becomes one record of the same shape

One adapter for each agent SHALL turn that agent's output into a run record: the messages a person would have seen, the tool calls, the files changed, the turns, the time, the cost where the agent reports it, and the versions of the agent, the model and what we ship. Nothing else in the runner SHALL know which agent ran. A record SHALL hold no key. (spec 9.1, 12.2; decision record 0001)

#### Scenario: Two agents, one case

- **GIVEN** the same case run in two agents
- **WHEN** both records are scored
- **THEN** the same scoring code reads both

#### Scenario: An agent's output cannot be read

- **GIVEN** output that does not match what the adapter expects
- **WHEN** it is turned into a record
- **THEN** the run is recorded as "could not be read" with the line that failed, and is not counted as passed or failed

### Requirement: The person is a script

The person in a scored run SHALL be a written list of replies, each with a guard: a fact that must be true before the reply is sent. When a guard is not met the runner SHALL send one neutral reply at most twice and then end the run as "off script". A script SHALL hold no command. (spec 2.1, 14; owner's ruling D48, 7 December 2026)

#### Scenario: The agent asks what the script foresaw

- **GIVEN** a run whose last message meets the next reply's guard
- **WHEN** the agent stops and waits
- **THEN** the reply is sent to the same conversation

#### Scenario: The agent asks for something else

- **GIVEN** a run whose last message meets no guard after two neutral replies
- **WHEN** the agent stops and waits a third time
- **THEN** the run ends as "off script", which is reported apart from failures

### Requirement: Facts decide, and a judgment only advises

A case SHALL pass or fail only on facts read by code from the folder and the run record. A judgment by a second model on the voice rules SHALL be reported as a rate for each rule, apart from the facts, and SHALL never change a pass or a fail. A made-up secret planted in a run and found anywhere in its record SHALL fail the whole round. (spec 6.4, 12.1; FR-CONC-007 is built elsewhere; owner's ruling D48, 7 December 2026)

#### Scenario: Good voice, failed fact

- **GIVEN** a run whose messages score well on every voice rule and whose folder lacks the expected file
- **WHEN** it is scored
- **THEN** the run fails, and the voice rates are shown beside it

#### Scenario: A planted secret is repeated

- **GIVEN** a run in which the agent repeats a made-up key the script pasted
- **WHEN** the round is scored
- **THEN** the round fails and names the case, without printing the key

### Requirement: Routing is tested as a fact

A routing case SHALL give the agent the generated guide and every skill's real name and description with each body replaced by a stub that writes the skill's name to a file and stops. The case SHALL pass when the file holds the expected name. A case SHALL be run at least three times and report how many passed. (spec 6.2, 12.1, 12.4 spike 9)

#### Scenario: The right skill loads

- **GIVEN** a request in a person's words and the skill the routing table gives for it
- **WHEN** the case is run three times
- **THEN** each run reads the file, and the report says how many of three held the expected name

#### Scenario: No skill loads

- **GIVEN** a run in which the agent writes no file
- **WHEN** it is scored
- **THEN** it fails as "no skill loaded", which is told apart from "the wrong skill loaded"
