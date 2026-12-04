# test-harness

## Purpose

How an agent working in this repository tries its work quickly, layer by layer, without slowing the check that runs before every commit. The layers themselves are set by the decision record that `research-test-architecture` drafts; the requirements here are the ones already ruled.

## ADDED Requirements

### Requirement: The check before every commit stays fast and self-contained

`pnpm check` SHALL finish well under a minute and SHALL hold no test that reaches the network, needs an account, spawns a process or drives a browser. Every other layer SHALL run from its own command, outside `pnpm check`. (root guide, "Testing, for now"; spec 12.2)

#### Scenario: A heavier layer is added

- **GIVEN** a new layer of test that needs the network or a child process
- **WHEN** it is added to the repository
- **THEN** it has its own command and `pnpm check` does not run it

#### Scenario: A slow test reaches the check

- **GIVEN** a change that would take `pnpm check` past its limit
- **WHEN** it is proposed
- **THEN** the change says so and asks the owner before it is merged

### Requirement: Each layer has one command, named in the guides

Each layer of test the accepted decision record names SHALL be run by one command, and each directory guide's "Testing here" SHALL name the layers and commands that apply to that directory. (spec 12.2; owner's request, 4 December 2026)

#### Scenario: An agent finishes work in a directory

- **GIVEN** an agent that has changed files in one working directory
- **WHEN** it reads that directory's guide
- **THEN** it finds the commands to run for that directory and what each proves

#### Scenario: A layer cannot run here

- **GIVEN** a layer that needs something this machine lacks, such as a sandbox key or a browser
- **WHEN** its command is run
- **THEN** it says in one plain sentence what is missing and exits without a false pass

### Requirement: Nothing shipped can reach the harness's destructive parts

Code in the harness that makes, empties or deletes anything on an outside service SHALL live outside every package and template that ships, and SHALL act only on resources marked as belonging to the sandbox. (root guide, "Rules that do not bend"; owner's request, 4 December 2026)

#### Scenario: A shipped package imports from the harness

- **GIVEN** a file under `packages`, `templates`, `skills`, `library` or `plugins` that imports the harness's sandbox code
- **WHEN** the checks run
- **THEN** they fail and name the file

#### Scenario: A resource without the sandbox mark

- **GIVEN** a project or repository whose name does not carry the sandbox mark
- **WHEN** the harness is asked to empty or delete it
- **THEN** it refuses and changes nothing

### Requirement: No secret in a test or a recording

No test, fixture or recorded answer SHALL hold a key, a token, a project identifier, a person's name or an email address. (root guide, "Testing, for now" and "Rules that do not bend")

#### Scenario: A recording is refreshed

- **GIVEN** a recorded answer from a real service
- **WHEN** it is saved to the repository
- **THEN** every secret and identifier in it has been replaced, and the secret scan passes
