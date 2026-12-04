# app-shell

## Purpose

The frame a generated app has before its first feature: its layouts, its account page, what it shows when there is nothing to show, and the two patterns every feature copies.

## ADDED Requirements

### Requirement: Layouts, an account page and the four states

A generated app SHALL have a signed-out layout and a signed-in layout with navigation, a user menu, a light and dark switch and sign-out; an account page where a person changes their name and password and deletes their account; and error, not-found, loading and empty states. Deleting the account SHALL ask for a yes first. (FR-UI-001; spec 7.5)

#### Scenario: A signed-in person looks around

- **GIVEN** a signed-in person on a phone
- **WHEN** they open the signed-in home
- **THEN** they see navigation, a user menu with sign-out, and a light and dark switch, with no sideways scrolling

#### Scenario: An address that does not exist

- **GIVEN** any person
- **WHEN** they open an address the app does not have
- **THEN** they see the not-found page with a way back

#### Scenario: A page fails

- **GIVEN** a page whose data cannot be loaded
- **WHEN** it is opened
- **THEN** the error state shows one plain sentence and a way to try again, and no stack trace

#### Scenario: Deleting the account

- **GIVEN** a signed-in person on the account page
- **WHEN** they choose to delete their account
- **THEN** nothing is deleted until they say yes to a question that names what will be lost

#### Scenario: Deleting the account is refused

- **GIVEN** a person who answers no
- **WHEN** the question closes
- **THEN** the account and its data are unchanged

### Requirement: One worked form and one worked list

A generated app SHALL have one form with schema validation, the error beside its field, a pending state and a toast on success, and one list with loading, empty and error states. Both SHALL read through `src/server/queries` and write through `src/server/actions`. (FR-UI-004; spec 7.4, 7.5)

#### Scenario: A field is wrong

- **GIVEN** the worked form
- **WHEN** it is sent with a field that fails validation
- **THEN** the error shows beside that field and nothing is saved

#### Scenario: A save succeeds

- **GIVEN** the worked form with good values
- **WHEN** it is sent
- **THEN** it shows a pending state, then a toast saying it was saved

#### Scenario: A list with nothing in it

- **GIVEN** the worked list and no rows
- **WHEN** it is opened
- **THEN** the empty state says what would appear here and what to do first

### Requirement: A style page in development only

A generated app SHALL have a page that shows every theme token and every primitive on one screen. It SHALL be reachable only in development. (FR-UI-005; spec 7.5)

#### Scenario: In development

- **GIVEN** the app running in development
- **WHEN** the style page is opened
- **THEN** every token and primitive is shown in the current theme

#### Scenario: In production

- **GIVEN** the deployed app
- **WHEN** the style page's address is opened
- **THEN** the not-found page is shown

### Requirement: Titles, a favicon and a share image

Every page of a generated app SHALL have a title and a description, and the app SHALL have a favicon and a share image. (FR-UI-007; spec 7.5)

#### Scenario: A page's title

- **GIVEN** any page of the app
- **WHEN** it is opened
- **THEN** its title names the page and the app, and it has a description

#### Scenario: A new page with no title

- **GIVEN** a page added with no title of its own
- **WHEN** it is opened
- **THEN** it shows the app's default title and description, never an empty one
