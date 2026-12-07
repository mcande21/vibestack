# setup-supabase

## Purpose

The steps of set-up that give an app two Supabase projects, development and production, each with the starter schema, and the development settings where the agent runs.

## ADDED Requirements

### Requirement: Two projects, after saying what they cost

Set-up SHALL create two Supabase projects for an app, development and production. Before the first is created it SHALL say that this uses both projects of the free plan, and it SHALL create neither without `--yes`. Set-up SHALL never delete or pause a project, and never choose a paid plan. (FR-SCAF-015; spec 8.1, 8.4; decision record 0009)

#### Scenario: Run without --yes

- **GIVEN** a signed-in person and an app with no projects
- **WHEN** `plumbwell setup` is run without `--yes`
- **THEN** the plan names both projects and says that they use both free projects
- **AND** no project is created

#### Scenario: Both are created

- **GIVEN** a signed-in person with both free projects unused
- **WHEN** set-up is run with `--yes`
- **THEN** a development and a production project exist, set-up waits with progress until both are ready, and their non-secret identity is in `.plumbwell/project.json`

#### Scenario: The free plan has no room

- **GIVEN** an account whose free projects are already used
- **WHEN** set-up tries to create a project
- **THEN** it stops with a failure whose code names the limit, creates nothing more, and deletes or pauses nothing

#### Scenario: One project exists from an interrupted run

- **GIVEN** `.plumbwell/project.json` names a development project that exists, and no production project
- **WHEN** set-up is resumed
- **THEN** only the production project is created

#### Scenario: Several organisations and no terminal

- **GIVEN** an account with several organisations and no terminal to prompt in
- **WHEN** set-up reaches the choice
- **THEN** it exits 10 with the organisations in plain words and the flag that names one, and does not wait

### Requirement: Sign-in to Supabase is the person's

Set-up SHALL check for a sign-in to Supabase and, where there is none, stop with one action: a link the person opens on their own device, or, where a tool can only use a token, a request that the named token be kept where the agent's environment keeps secrets. Set-up SHALL NOT create the account or accept terms for the person. (spec 8.1, 9.2, 11.1; decision record 0011)

#### Scenario: Not signed in, in a cloud agent

- **GIVEN** a cloud agent with no sign-in to Supabase
- **WHEN** set-up reaches the sign-in step
- **THEN** it exits 10 with a link and no browser is opened on the agent's machine

#### Scenario: The sign-in has expired

- **GIVEN** a stored sign-in the service no longer accepts
- **WHEN** set-up checks it
- **THEN** the step is not satisfied and the person is asked to sign in again

#### Scenario: The agent has nowhere better than a plain variable

- **GIVEN** a cloud agent whose environment has no place for secrets but a plain variable
- **WHEN** set-up asks for the Supabase token
- **THEN** it says plainly that the token will sit in a plain variable and who can read it
- **AND** it asks for the narrowest token the service offers, and reminds the person to remove it when set-up is done

### Requirement: The right keys go to the right place

Set-up SHALL fetch each project's address, publishable key and secret key and write the development project's settings where the agent runs, in a file Git ignores or in the agent's own settings. It SHALL NOT use the legacy keys, SHALL NOT print a key, and SHALL NOT write the production project's secret key where development code runs. (spec 8.3, 8.4, 11)

#### Scenario: Settings are written

- **GIVEN** both projects are ready
- **WHEN** the keys step runs
- **THEN** the three development settings exist where the agent runs and no key is in the output or in a tracked file

#### Scenario: The settings file is not ignored

- **GIVEN** the file the settings would be written to is tracked by Git
- **WHEN** the keys step runs
- **THEN** it stops with a plain failure and writes no key

### Requirement: The starter schema reaches both projects with no Docker

Set-up SHALL apply the starter migration to the development project and to the production project, and generate the app's types from development. Every database command SHALL target a remote project and SHALL run on a machine with no Docker. (spec 8.1, step 7; owner's decision, 4 December 2026)

#### Scenario: Both are migrated

- **GIVEN** two ready projects with no schema
- **WHEN** the migrate step runs
- **THEN** both have the starter schema and the generated types match development

#### Scenario: The second migration fails

- **GIVEN** development is migrated and production cannot be reached
- **WHEN** the migrate step runs
- **THEN** set-up stops with a plain failure, and resuming applies the migration to production only

#### Scenario: The database's own port cannot be reached

- **GIVEN** an agent whose network refuses the database's own port
- **WHEN** set-up reaches the migration
- **THEN** it applies the migration by a road that needs only web traffic, or stops with the one step that does
- **AND** it does not report the schema as applied until it has checked that it is

### Requirement: Sign-in addresses can be set to match where the app runs

Set-up SHALL be able to set a project's site address and redirect addresses so that sign-in links point at the app's real address for that project, and never at a local address in production. (spec 8.1, step 11; spec 10)

#### Scenario: Addresses are set

- **GIVEN** the app's staging and production addresses
- **WHEN** the addresses step runs
- **THEN** the development project accepts the staging and preview addresses and the production project the production address

#### Scenario: The addresses cannot be set from a command

- **GIVEN** the service gives no way to set them without the person
- **WHEN** the step runs
- **THEN** it exits 10 with the exact page and the values to enter, one project at a time
