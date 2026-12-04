# service-connections

## Purpose

How a generated app's agent is connected to the app's own Supabase projects and Vercel project through MCP, scoped so that it reaches this app and nothing else.

## ADDED Requirements

### Requirement: The Supabase and Vercel servers are registered for the agents found, scoped to this project

Set-up SHALL register the Supabase and Vercel MCP servers for each supported agent it finds, in that agent's published configuration format. The Supabase connection SHALL be limited to this app's projects with account-level tools off; the connection to the development project MAY write and the connection to the production project SHALL be read-only. The configuration SHALL hold no key or token. (FR-SCAF-011; spec 8.5, 11.2)

#### Scenario: Connections are registered

- **GIVEN** an app with its two Supabase projects and its Vercel project
- **WHEN** the connections step runs
- **THEN** each supported agent's configuration names the Supabase server for the development project, the Supabase server for the production project as read-only, and the Vercel server
- **AND** no file written holds a key or a token

#### Scenario: Run before the projects exist

- **GIVEN** `.plumbwell/project.json` has no Supabase projects yet
- **WHEN** the connections step runs
- **THEN** it is not satisfied and writes no connection that reaches a whole account

#### Scenario: The configuration was edited to widen it

- **GIVEN** a configuration whose production connection is no longer read-only, or whose scope was removed
- **WHEN** the step checks whether it is done
- **THEN** it is not satisfied, and running it restores the scoped form

#### Scenario: The person's own servers are in the same file

- **GIVEN** a configuration file that also holds servers the person added
- **WHEN** the step writes its entries
- **THEN** the person's entries are unchanged

#### Scenario: The file cannot be read

- **GIVEN** a configuration file that is not what its format says
- **WHEN** the step runs
- **THEN** it exits 1 naming the file and overwrites nothing

### Requirement: Where the agent keeps its configuration elsewhere, the person gets one step

Where a supported agent keeps MCP configuration outside the repository, set-up SHALL stop with the one action that registers the servers there, and a check for it. The agent SHALL run each server's sign-in its own way; set-up SHALL NOT sign in for the person. (spec 8.5; decision record 0011)

#### Scenario: Configuration outside the repository

- **GIVEN** an agent whose MCP configuration is kept for the user, not for the project
- **WHEN** the connections step runs
- **THEN** it exits 10 with one action and the exact values, scoped to this project, and `verify` set to the `doctor` check for connections

#### Scenario: No terminal to prompt in

- **GIVEN** no terminal and an agent that needs the outside step
- **WHEN** the step runs
- **THEN** it exits 10 with the payload and does not wait

#### Scenario: No supported agent is found

- **GIVEN** set-up cannot tell which agent is in use
- **WHEN** the connections step runs
- **THEN** it writes the configuration for every supported agent that keeps it in the repository, and says so
