# auth

## Purpose

How a person gets an account in a generated app, signs in and out, and what a signed-out person cannot reach.

## ADDED Requirements

### Requirement: Sign up, sign in, sign out and a protected page

A generated app SHALL let a person sign up, sign in and sign out with no code written by them, and SHALL have a page that only a signed-in person can open. Whether a person is signed in SHALL be decided on the server from a session the server has verified. (FR-SCAF-007; spec 7.5)

#### Scenario: A new person signs up

- **GIVEN** a generated app connected to its database
- **WHEN** a person signs up with an email address and a password
- **THEN** they have an account and can reach the protected page once signed in

#### Scenario: A signed-out person opens the protected page

- **GIVEN** a person who is not signed in
- **WHEN** they open the protected page
- **THEN** they are sent to the sign-in page and see none of the protected page

#### Scenario: A wrong password

- **GIVEN** a person with an account
- **WHEN** they sign in with a wrong password
- **THEN** the form says in one plain sentence that the email address or password is wrong, and does not say which

#### Scenario: Signing out

- **GIVEN** a signed-in person
- **WHEN** they sign out
- **THEN** the protected page sends them to sign in again

### Requirement: The server reaches the database as the signed-in person

The app's server SHALL query the database with the publishable key and the person's session cookie, so that Row Level Security decides what is returned. The browser client SHALL be used only to sign in and out. The secret key SHALL be used in one server-only module that never carries a person's cookies. (spec 7.4; decision record 0007)

#### Scenario: A server query for a signed-in person

- **GIVEN** a signed-in member
- **WHEN** the server runs a query for them
- **THEN** the database returns only the rows its policies allow that person

#### Scenario: The admin client is imported in browser code

- **GIVEN** a file that runs in the browser
- **WHEN** it imports the module that holds the secret key
- **THEN** the build fails

#### Scenario: Supabase is not configured

- **GIVEN** an app with no Supabase settings
- **WHEN** the sign-in page is opened
- **THEN** it says in one plain sentence that sign-in is not set up yet, and the landing page still works
