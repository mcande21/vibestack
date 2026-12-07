# setup-vercel

## Purpose

The steps of set-up that connect an app to Vercel, put the right settings in each environment without the person editing anything, and make the first deploy to a staging address and a production address.

## ADDED Requirements

### Requirement: Settings are written for each environment with no editing by the person

Set-up SHALL write the app's settings where the agent runs and on Vercel for each environment. Previews and staging SHALL carry the development project's settings and production SHALL carry the production project's; neither set SHALL ever be written to the other's environment. The secret key SHALL be marked sensitive on Vercel and SHALL never be given a name that the browser can read. The person SHALL NOT have to edit a file or a settings page. (FR-SCAF-005; spec 8.3, 8.4)

#### Scenario: Settings are written

- **GIVEN** two Supabase projects and a linked Vercel project
- **WHEN** the settings step runs with `--yes`
- **THEN** each of the three settings exists for previews and staging with the development values and for production with the production values
- **AND** no value is printed

#### Scenario: A crossed setting is found

- **GIVEN** production on Vercel carries a development value, or a preview carries a production value
- **WHEN** the settings step checks what is there
- **THEN** the step is not satisfied, the plan says which setting will be corrected, and nothing is changed without `--yes`

#### Scenario: A new cloud session has no settings

- **GIVEN** a cloud agent whose machine is new and an app that is fully set up
- **WHEN** the settings step is run alone
- **THEN** the development settings are present where the agent runs again, and the production secret key is not

#### Scenario: A setting cannot be written

- **GIVEN** Vercel refuses a setting
- **WHEN** the settings step runs
- **THEN** set-up stops with a plain failure naming the setting, not its value

### Requirement: Vercel is connected to the repository

Set-up SHALL check for a sign-in to Vercel, then create a Vercel project for the app and connect it to the app's GitHub repository, so that every pull request gets a preview address. It SHALL NOT create the account, accept terms, choose a paid plan or delete a project. Where the connection needs a click by the person, set-up SHALL stop with that one action. (spec 8.1, step 8; spec 11.1)

#### Scenario: Not signed in, in a cloud agent

- **GIVEN** a cloud agent with no sign-in to Vercel
- **WHEN** set-up reaches the Vercel step
- **THEN** it exits 10 with a link the person opens on their own device

#### Scenario: Several teams and no terminal

- **GIVEN** an account with several teams and no terminal to prompt in
- **WHEN** set-up must choose
- **THEN** it exits 10 with the teams in plain words and the flag that names one, and does not wait

#### Scenario: Run without --yes

- **GIVEN** an app with no Vercel project
- **WHEN** `plumbwell setup` is run without `--yes`
- **THEN** the plan says a project will be created and connected to the repository, and nothing is created

#### Scenario: The connection needs the person

- **GIVEN** Vercel has no access to the person's GitHub repository
- **WHEN** set-up tries to connect them
- **THEN** it exits 10 with the exact link and what the person will see

#### Scenario: The repository belongs to an organisation

- **GIVEN** a repository owned by a GitHub organisation and a Vercel account on the free plan
- **WHEN** set-up reaches Vercel
- **THEN** it stops before creating anything on Vercel
- **AND** one plain sentence says why and gives the one thing to do

### Requirement: The first deploy reaches staging and production, and the addresses are returned

Set-up SHALL deploy the app to the staging address and to production, check that each answers, and return both addresses. After set-up, a merge to the main branch SHALL update staging only; production SHALL change only on the person's "ship it". Set-up SHALL then set each Supabase project's sign-in addresses to match the address that uses it. (FR-SCAF-008; spec 8.1, steps 10 and 11; spec 8.4)

#### Scenario: Both deploys succeed

- **GIVEN** settings are in place for each environment
- **WHEN** the deploy step runs with `--yes`
- **THEN** the result holds a staging address and a production address, and each answered when checked
- **AND** the development project accepts sign-in from staging and the production project from production

#### Scenario: The build fails

- **GIVEN** a deploy whose build fails
- **WHEN** the deploy step runs
- **THEN** set-up exits 1 with one plain sentence and the command that shows the build's log, and no stack trace

#### Scenario: A deploy is not ready in time

- **GIVEN** a deploy that has not finished within the time limit
- **WHEN** the deploy step waits
- **THEN** it stops with a plain failure, and resuming checks the same deploy before starting another

#### Scenario: A sign-in address points at a local address

- **GIVEN** the production project's site address is a local address
- **WHEN** the step that sets sign-in addresses checks it
- **THEN** it is corrected to the production address

#### Scenario: Production follows the release branch

- **GIVEN** a project set up with the main branch as staging and a branch named `release` as production
- **WHEN** a commit is merged to the main branch
- **THEN** the staging address shows it and production is unchanged
