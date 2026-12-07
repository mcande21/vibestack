# test-sandbox

## Purpose

How set-up is tried against real GitHub, Supabase and Vercel accounts without anything Plumbwell ships being able to delete, and without any key that can reach an account holding something real.

## ADDED Requirements

### Requirement: Nothing shipped can reach the sandbox's destructive parts

Code that makes, empties or deletes anything on an outside service for a test SHALL live only in `scripts/sandbox`. `pnpm check` SHALL fail when a file under `packages`, `templates`, `skills`, `library` or `plugins` imports from `scripts/sandbox`, or names a command or an address that deletes a project or a repository. (spec 11.2; root guide, "Rules that do not bend")

#### Scenario: A shipped package imports the sandbox

- **GIVEN** a file under `packages` that imports from `scripts/sandbox`
- **WHEN** `pnpm check` runs
- **THEN** it fails and names the file

#### Scenario: A shipped file names a delete call

- **GIVEN** a file under `packages` that holds a command which deletes a cloud project
- **WHEN** `pnpm check` runs
- **THEN** it fails and names the file and the line

### Requirement: Only a marked resource of the sandbox account is ever changed

Everything the sandbox empties, pauses or deletes SHALL go through one function. That function SHALL read the resource back from the service and refuse unless its name starts with the sandbox mark and its owner is the expected sandbox account, team or organisation, taken from the environment. It SHALL act on one named resource at a time. (spec 11.2; root guide, "Rules that do not bend"; decision record 0012)

#### Scenario: A resource without the mark

- **GIVEN** a project whose name does not start with the sandbox mark
- **WHEN** the sandbox is asked to delete it
- **THEN** it refuses, changes nothing, and says which rule refused it

#### Scenario: A marked resource in the wrong account

- **GIVEN** a project whose name carries the mark but whose owner is not the expected sandbox organisation
- **WHEN** the sandbox is asked to empty it
- **THEN** it refuses and changes nothing

### Requirement: A run starts by proving whose keys it holds

Before any run, the sandbox SHALL ask each service whose key it holds and SHALL stop, changing nothing, unless every answer is the expected sandbox account. With a key missing it SHALL say which setting is not configured and exit 1; it SHALL NOT report a pass. (spec 9.2, 11.2; `docs/conventions.md`, section 5; decision record 0011)

#### Scenario: No keys on this machine

- **GIVEN** a machine with no sandbox keys
- **WHEN** `pnpm test:sandbox` is run with no terminal
- **THEN** it names the settings that are missing in one plain sentence, exits 1, and asks nothing

#### Scenario: A key for a real account in the wrong place

- **GIVEN** a key that belongs to an account other than the sandbox's
- **WHEN** a run starts
- **THEN** it stops before any change and says the key is not the sandbox's, without printing the key or the account's name

### Requirement: One step of set-up can be tried alone

`pnpm test:sandbox <step>` SHALL sweep away marked resources left by a dead run, bring the standing set to the named state the step expects by looking at what exists and changing only what differs, run that one step, check the result, and remove what the step made. Only one run SHALL go at a time. It SHALL NOT be part of `pnpm check`. (spec 8.1, 12.2; decision record 0004; owner's ruling D46, 7 December 2026)

#### Scenario: The Vercel step alone

- **GIVEN** a standing set with both databases migrated
- **WHEN** the Vercel step is tried
- **THEN** a marked Vercel project is made and checked, then deleted, and the repository and the databases are as they were

#### Scenario: A run is already going

- **GIVEN** a sandbox run in progress
- **WHEN** a second is started
- **THEN** the second says a run is in progress and exits 1 without changing anything

#### Scenario: A service is slow to create a project

- **GIVEN** a service that does not report a new project healthy within the wait
- **WHEN** a run is waiting for it
- **THEN** the run ends as "try again later", sweeps what it made, and is not reported as a failure of Plumbwell
