# release

## Purpose

How a finished change reaches the staging address by itself, how the person's "ship it" puts it in front of real users, and how "undo" brings the previous version back.

## ADDED Requirements

### Requirement: The agent merges when every check is green, and a merge never reaches real users

The agent SHALL merge a change's pull request when every check on it is green, without asking the person. A merge SHALL update the staging address, on the development database, and SHALL NOT change what real users see or touch the production database. (FR-SHIP-001; spec 4.2, 8.4)

#### Scenario: Every check is green

- **GIVEN** a pull request for an approved change with every check green
- **WHEN** the agent reaches the end of the change's tasks
- **THEN** it merges without asking, and the staging address shows the change

#### Scenario: A check is red

- **GIVEN** a pull request with a failed check
- **WHEN** the agent would merge
- **THEN** it does not merge, and it does not skip, disable or bypass the check to get there

#### Scenario: After a merge, production is as it was

- **GIVEN** a change that adds a migration has been merged
- **WHEN** production is looked at
- **THEN** the live version and the production database are unchanged

### Requirement: Three things to try after a merge

After a merge the agent SHALL give the person the staging address and a list of three things to try that are specific to the change, for a phone and for a desktop. (FR-FLOW-008; spec 4.2)

#### Scenario: A change is merged

- **GIVEN** a merged change that added a feature
- **WHEN** the agent reports
- **THEN** the message has the staging address and three steps that name this feature's own screens and actions

#### Scenario: Staging did not update

- **GIVEN** a merge whose staging deploy failed
- **WHEN** the agent would report
- **THEN** it says in one plain sentence that staging did not update and what it is doing about it, and gives no list to try

### Requirement: Ship it shows, asks, applies, puts live and verifies

`plumbwell ship` SHALL show in plain words what will change for real users since the last release, ask separately for anything that deletes data or a column, apply the pending migrations to the production database, put the staged version live, verify that the live app answers and that sign-in works, and return the address. It SHALL change nothing without `--yes`, and SHALL run only on the person's word. (FR-SHIP-002; spec 4.3, 11.1)

#### Scenario: Run without --yes

- **GIVEN** staging is ahead of production
- **WHEN** `plumbwell ship` is run
- **THEN** it prints what will change and changes nothing

#### Scenario: A release with only additions

- **GIVEN** pending migrations that only add, and the person has said "ship it"
- **WHEN** `plumbwell ship --yes` is run
- **THEN** the migrations are applied to production, the staged version is live, the live app answers, sign-in works, and the address is returned

#### Scenario: A migration deletes a column

- **GIVEN** a pending migration that drops a column
- **WHEN** `plumbwell ship --yes` is run without the separate yes for it
- **THEN** it exits 10 naming what would be deleted in plain words, and applies nothing

#### Scenario: No terminal to prompt in

- **GIVEN** a release that needs a yes and no terminal
- **WHEN** `plumbwell ship` is run
- **THEN** it exits with the plan and what must be confirmed, and does not wait

#### Scenario: A migration fails on production

- **GIVEN** a pending migration that production refuses
- **WHEN** `plumbwell ship --yes` applies it
- **THEN** the staged version is not put live, the command exits 1 with one plain sentence, and the live version is the one that was live before

#### Scenario: The live app does not answer after release

- **GIVEN** the staged version was put live and the check of the live app fails
- **WHEN** `plumbwell ship` verifies
- **THEN** it exits 1 saying so and that `plumbwell undo` puts the previous version back

#### Scenario: Nothing to release

- **GIVEN** production already runs the staged version and no migration is pending
- **WHEN** `plumbwell ship` is run
- **THEN** it exits 0 saying there is nothing new to ship

#### Scenario: Staging did not pass its checks

- **GIVEN** the staged version is not one whose checks were green
- **WHEN** `plumbwell ship --yes` is run
- **THEN** it exits 1 and releases nothing

### Requirement: Undo puts the previous version live and leaves the database

`plumbwell undo` SHALL put the previous version of the app live again. It SHALL NOT reverse, drop or change anything in the database. It SHALL say that the database was not reversed and that a data problem is fixed by a new change. (FR-SHIP-003; spec 4.3)

#### Scenario: Undo after a release

- **GIVEN** a release was shipped and the person says "undo that"
- **WHEN** `plumbwell undo --yes` is run
- **THEN** the version that was live before is live again, the production database is as it was after the release, and the address is returned

#### Scenario: Run without --yes

- **GIVEN** a previous version exists
- **WHEN** `plumbwell undo` is run
- **THEN** it says which version would be put back and changes nothing

#### Scenario: There is nothing to go back to

- **GIVEN** an app with one release only, or a previous version the host no longer keeps
- **WHEN** `plumbwell undo` is run
- **THEN** it exits 1 saying there is no earlier version to put back, and changes nothing

#### Scenario: A second undo in a row

- **GIVEN** an undo has just been done and no release has followed it
- **WHEN** the person asks to undo again
- **THEN** nothing is changed
- **AND** the result says only one step can be undone at once and offers to release an older version again, saying it takes a few minutes

### Requirement: The first release runs a checklist

The first time the person says "ship it", the agent SHALL run a release checklist before releasing: the email service, the sign-in settings for real users, and the limits of the plans the app is on, in plain words with links to the current pricing pages. It SHALL offer a custom domain. Nothing on the checklist SHALL be bought, upgraded or changed without the person's yes. (FR-FLOW-009; spec 4.3, 10, 11.1)

#### Scenario: The first release

- **GIVEN** an app that has never been released
- **WHEN** the person says "ship it"
- **THEN** the agent goes through the checklist one item at a time before `plumbwell ship --yes` is run

#### Scenario: A later release

- **GIVEN** an app that has been released before
- **WHEN** the person says "ship it"
- **THEN** the checklist is not repeated

#### Scenario: A sign-in address is wrong for real users

- **GIVEN** the production project's sign-in address points at a local address
- **WHEN** the checklist runs
- **THEN** the release waits until it is corrected

### Requirement: The first release does not go ahead silently on test email

The first release SHALL NOT go ahead while production still uses Supabase's test email unless the person has been told what that means and offered the library's email entry. If they choose to go on without it, the release SHALL go ahead. (FR-SHIP-004; spec 4.3; owner's decision, 4 December 2026)

#### Scenario: Production uses test email

- **GIVEN** a first release and a production project on Supabase's test email
- **WHEN** `plumbwell ship` is run
- **THEN** it exits 10 saying in plain words what test email cannot do for real users, and offering the email entry

#### Scenario: The person goes on without it

- **GIVEN** the person was told and said to ship anyway
- **WHEN** `plumbwell ship --yes` is run with the flag that records that answer
- **THEN** the release goes ahead

#### Scenario: Whether test email is in use cannot be known

- **GIVEN** the check of the email settings cannot reach the service
- **WHEN** `plumbwell ship` is run for the first release
- **THEN** it treats the answer as not known, says so, and does not release
