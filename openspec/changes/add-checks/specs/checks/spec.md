# checks

## Purpose

The commands that hold a generated app to its rules, and the message a failure gives: written for the agent that will read it, so that the fault is fixed in one more turn.

## ADDED Requirements

### Requirement: A check for every rule that can be checked, with a fix message

Every rule that can be checked SHALL have a `plumbwell check` subcommand, and `plumbwell check` alone SHALL run them all. A failure SHALL name the rule's id, the place, the fault, the exact fix, the command to run again and where the rule's body is. With `--json` the same fields SHALL be returned as data. A check SHALL exit 0 when the rule holds and 1 when it does not. (FR-METH-008; spec 7.6)

#### Scenario: A check fails

- **GIVEN** a migration that creates a table without Row Level Security
- **WHEN** `plumbwell check access-rules` is run
- **THEN** it exits 1
- **AND** the message gives the rule's id, the file and line, what is wrong, the exact statement to add, the command to run again and the path of the rule's body

#### Scenario: The same failure as data

- **GIVEN** the same migration
- **WHEN** `plumbwell check access-rules --json` is run
- **THEN** standard output is one JSON document whose `failures` list holds `rule`, `where`, `what`, `fix`, `rerun` and `read` for each

#### Scenario: All checks at once

- **GIVEN** an app that breaks two different rules
- **WHEN** `plumbwell check` is run
- **THEN** every check runs, both failures are reported, and it exits 1

#### Scenario: A run with no terminal to prompt in

- **GIVEN** standard input that is not a terminal
- **WHEN** any check is run
- **THEN** it asks nothing and exits 0 or 1

#### Scenario: A check that cannot run

- **GIVEN** a check that needs the hosted project and no sign-in to it
- **WHEN** it is run
- **THEN** it does not pass: it exits 1 or 10 and says in one sentence what is needed

### Requirement: The browser reaches data only through the app's server

The `boundary` check SHALL fail when code that can load in a browser imports a database client other than the sign-in client, or names a database address. The two accepted exceptions SHALL pass: a webhook or callback at a Route Handler, and a large upload sent to storage with an address the server issued. (FR-METH-004; spec 7.3, 7.4; decision record 0007)

#### Scenario: A component queries the database

- **GIVEN** a file marked for the browser that imports the server's database client
- **WHEN** `plumbwell check boundary` is run
- **THEN** it exits 1, names the file, and says to move the read into `src/server/queries`

#### Scenario: The sign-in client in the browser

- **GIVEN** a browser file that imports only the sign-in client
- **WHEN** `plumbwell check boundary` is run
- **THEN** it exits 0

### Requirement: A table without Row Level Security fails

The `access-rules` check SHALL fail when a table in the migration files has Row Level Security off or has no policy. Where the hosted project can be reached it SHALL also run Supabase's database advisors against it, with the remote flag and no local database. (FR-FLOW-007; spec 7.3; owner's decision on Docker, 4 December 2026)

#### Scenario: A table with Row Level Security on and no policy

- **GIVEN** a migration that turns Row Level Security on for a table and adds no policy
- **WHEN** `plumbwell check access-rules` is run
- **THEN** it exits 1 and says to add one policy for each operation in the same file

#### Scenario: The hosted project cannot be reached

- **GIVEN** migration files that pass and no connection to the hosted project
- **WHEN** `plumbwell check access-rules` is run
- **THEN** the file check's result stands
- **AND** the output says the advisors did not run and why

### Requirement: Secrets never reach a commit

The `secrets` check SHALL fail when what is being committed holds a string shaped like a known key, when a settings file other than the example is tracked, or when a setting named as a secret has a `NEXT_PUBLIC_` name. It SHALL never print the string it found. (spec 7.3, 11.2; conventions, section 6)

#### Scenario: A key in a staged file

- **GIVEN** a staged file holding a string shaped like a secret key
- **WHEN** `plumbwell check secrets` is run
- **THEN** it exits 1, names the file and line, and shows the string masked
- **AND** the fix says to remove it and keep it where the agent's environment keeps secrets

### Requirement: Imports, open changes and generated files

The `imports` check SHALL fail when a feature imports another feature or when the secret key's module is imported outside the server. The `changes` check SHALL fail when code changes with no open OpenSpec change, and SHALL pass a small fix that took the short path. The `generated` check SHALL fail when a generated file differs from what its generator writes. (spec 7.3, 7.6; owner's decision, 4 December 2026)

#### Scenario: Code changed with no open change

- **GIVEN** staged changes under `src` and no open change
- **WHEN** `plumbwell check changes` is run
- **THEN** it exits 1 and says to propose the change first, or to take the short path if this is a small fix

#### Scenario: A generated file edited by hand

- **GIVEN** `docs/conventions.md` edited by hand
- **WHEN** `plumbwell check generated` is run
- **THEN** it exits 1 and says to run `plumbwell conventions build`
