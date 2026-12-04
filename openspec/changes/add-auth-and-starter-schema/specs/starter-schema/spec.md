# starter-schema

## Purpose

The first table of a generated app, its roles, and the access rules every later table copies.

## ADDED Requirements

### Requirement: A profiles table with a role and Row Level Security

A generated app SHALL carry a starter migration that creates a `profiles` table tied to accounts, with a UUID primary key, a role of member or admin, Row Level Security enabled and at least one policy. The same migration SHALL apply unchanged to the development and the production database. The first person to sign up SHALL be the admin and everyone after a member. (FR-SCAF-006; spec 7.4, 7.5; decision record 0009)

#### Scenario: The first person signs up

- **GIVEN** a database with the starter migration and no accounts
- **WHEN** a person signs up
- **THEN** a profile exists for them with the role admin

#### Scenario: A second person signs up

- **GIVEN** a database that already has an admin
- **WHEN** another person signs up
- **THEN** their profile has the role member

#### Scenario: A member tries to make themselves an admin

- **GIVEN** a signed-in member
- **WHEN** they try to change their own role
- **THEN** the database refuses the change

#### Scenario: A member reads another person's profile

- **GIVEN** two signed-in members
- **WHEN** one asks for the other's profile
- **THEN** the database returns only what the policies allow a member to see of another person

#### Scenario: Both databases

- **GIVEN** an empty development database and an empty production database
- **WHEN** the starter migration is applied to each through the Supabase command against the remote project
- **THEN** both have the same table, policies and grants, and no step needs Docker

### Requirement: Grants are given table by table

The starter migration SHALL grant the `profiles` table to the signed-in role only and SHALL grant nothing to the signed-out role. (spec 7.4)

#### Scenario: A signed-out request

- **GIVEN** a request to the database with no session
- **WHEN** it asks for profiles
- **THEN** it is refused

### Requirement: One worked read and one worked write

A generated app SHALL have one query in `src/server/queries` and one action in `src/server/actions` on the `profiles` table, the action checking its input against a schema, with types generated from the database in `src/types/database.ts`. (spec 7.4, 7.5)

#### Scenario: A write with bad input

- **GIVEN** the worked action
- **WHEN** it is called with input that does not match its schema
- **THEN** it returns the fault as a value naming the field, and the database is not called

#### Scenario: A write with good input

- **GIVEN** a signed-in person
- **WHEN** the worked action is called with good input
- **THEN** their own profile changes and no one else's
