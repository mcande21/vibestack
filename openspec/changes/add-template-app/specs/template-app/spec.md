# template-app

## Purpose

The app a person receives on the first day: what is in it and what must be true of it the moment it is copied.

## ADDED Requirements

### Requirement: A fresh copy is clean with no edits

A copy of the template SHALL install, build, type-check and lint with no error and no warning treated as an error, with no file edited and no setting present. (FR-SCAF-003; spec 6.1)

#### Scenario: A fresh copy

- **GIVEN** a copy of `templates/default` in an empty folder
- **WHEN** its dependencies are installed and its `build`, `typecheck` and `lint` scripts are run
- **THEN** each exits 0

#### Scenario: A change to the template breaks the copy

- **GIVEN** a change to the template that leaves a type error
- **WHEN** this repository's template check is run
- **THEN** it exits non-zero and names the script that failed

### Requirement: The layout the specification names

The template SHALL keep routes and layouts in `src/app`, each feature in its own folder under `src/features`, shadcn/ui primitives in `src/components/ui`, shared parts in `src/components`, reads in `src/server/queries` and writes in `src/server/actions`. (spec 7.1)

#### Scenario: Where a primitive lives

- **GIVEN** the template
- **WHEN** its files are listed
- **THEN** the primitives the skeleton names (button, input, label, form field, card, dialog, dropdown menu, toast, skeleton, avatar, badge, alert, tabs, table, separator) are under `src/components/ui`

#### Scenario: A primitive is missing

- **GIVEN** a template from which one named primitive was removed
- **WHEN** a page that uses it is built
- **THEN** the build fails, so the fresh-copy requirement catches it

### Requirement: Settings are checked when the app starts

The template SHALL read its settings through one module, `src/lib/env.ts`, which checks their shape, lets a secret be read only on the server, and refuses a secret under a `NEXT_PUBLIC_` name. A setting that is not yet present SHALL be reported as not configured, in one plain sentence, and SHALL NOT stop the first page from showing. (spec 7.3, 8.3; conventions, section 5)

#### Scenario: No settings yet

- **GIVEN** a fresh copy with no settings
- **WHEN** the app is started and the first page is opened
- **THEN** the page shows and says the app is running

#### Scenario: A badly formed setting

- **GIVEN** a setting whose value has the wrong shape
- **WHEN** code that needs it runs
- **THEN** the app says which setting is wrong in one plain sentence and does not print its value

#### Scenario: A secret under a public name

- **GIVEN** a setting named `NEXT_PUBLIC_` followed by a name that ends `_KEY`, `_SECRET`, `_TOKEN` or `_PASSWORD`, other than the publishable key
- **WHEN** the settings are checked
- **THEN** the check fails and names the setting

### Requirement: A first page

The template SHALL show a landing page at its root that works on a phone first and needs no account and no database. (spec 7.5)

#### Scenario: The first page on a phone

- **GIVEN** a running fresh copy
- **WHEN** the root address is opened at a phone's width
- **THEN** the page shows with no sideways scrolling

#### Scenario: The database is not set up

- **GIVEN** a fresh copy with no Supabase settings
- **WHEN** the root address is opened
- **THEN** the page still shows
