# error-catalogue

## Purpose

The known limits and failures of the services an app stands on, each recognised by the `plumbwell` command and answered the same plain way: what happened, the link, and the steps.

## ADDED Requirements

### Requirement: Known limit and billing errors become a link and steps

The `plumbwell` command SHALL hold a catalogue of known conditions, each with how it is recognised and its response. When a command fails with a recognised limit or billing error it SHALL return the response in the agent contract's form: one plain sentence, the link, and the steps one at a time, and no raw error as the message. An entry SHALL quote a number only where its source page is listed in the product specification's section 15. (FR-CONC-005; spec 5.2, 10)

#### Scenario: The free-project limit

- **GIVEN** set-up tries to create a project and the service refuses because the free projects are used
- **WHEN** the command reports the failure with `--json`
- **THEN** it exits 10 with a payload that says what happened in one sentence, links to the list of projects, and names the command to run afterwards

#### Scenario: A sign-in has expired

- **GIVEN** a command that fails because a service's sign-in has expired or been withdrawn
- **WHEN** the failure is matched
- **THEN** the response sends the person through the sign-in again by the concierge

#### Scenario: A failure the catalogue does not know

- **GIVEN** a failure that matches no entry
- **WHEN** the command reports it
- **THEN** it exits 1 with one plain sentence saying the step failed and that the technical details are available
- **AND** it does not present a guess as a known cause

#### Scenario: Run with no terminal to prompt in

- **GIVEN** a recognised condition that needs the person and no terminal to prompt in
- **WHEN** the command reports it
- **THEN** it exits 10 with the payload and does not wait

#### Scenario: An entry would quote an unsourced number

- **GIVEN** a catalogue entry whose response states a limit or a price with no listed source
- **WHEN** the catalogue is checked
- **THEN** the check fails and names the entry

### Requirement: A paused project is found at the start of a session

`plumbwell doctor` SHALL detect a paused Supabase project. The agent SHALL open the session with the restore step (what happened, the link, what to click, about how long it takes) and offer to wait and check again, before any command has failed. Plumbwell SHALL NOT restore, pause or delete a project itself. (FR-CONC-006; spec 4.5, 10, 11.1)

#### Scenario: Back after ten days

- **GIVEN** a development database paused for inactivity
- **WHEN** a session starts and `doctor` runs
- **THEN** the check reports it as needing the person, with the link to the project and the restore step
- **AND** the agent's first message is that step, in the concierge's voice

#### Scenario: The person has clicked restore

- **GIVEN** a project that is still starting
- **WHEN** the agent checks again
- **THEN** it says the database is waking and asks nothing more of the person, and goes on when the check passes

#### Scenario: The quick check cannot tell

- **GIVEN** the quick `doctor`, which makes no network call
- **WHEN** it cannot know whether a project is paused
- **THEN** it reports "not known", not "ok", and the full check runs before the database is first used

#### Scenario: The project cannot be reached at all

- **GIVEN** the service does not answer
- **WHEN** `doctor` checks the project
- **THEN** it reports that the project's state is not known and that this may pass, and does not tell the person their project is paused
