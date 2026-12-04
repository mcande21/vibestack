# conventions-catalogue

## Purpose

The rule files a generated app's conventions are built from: one rule per file in a fixed format, with a base set that covers every area the product specification names.

## ADDED Requirements

### Requirement: One rule per file, in one format

The catalogue SHALL hold each rule as one file with these fields: `id` (stable, prefixed with its area), `title`, `summary` (one line), `tier`, `scope`, `impact`, `source`, `checked`, `check`, `fix`, `record` and `added_by`. Its body SHALL say why, show an incorrect and a correct example, and say how to verify. (spec 7.6; `docs/research/conventions-catalogue.md`; owner's decision, 4 December 2026)

#### Scenario: A well-formed rule file

- **GIVEN** a rule file with every field and a body
- **WHEN** the catalogue is validated
- **THEN** no problem is reported for it

#### Scenario: A rule file with a field missing

- **GIVEN** a rule file with no `summary`
- **WHEN** the catalogue is validated
- **THEN** one line names the file and the missing field
- **AND** the validation exits non-zero

#### Scenario: Two rules with one id

- **GIVEN** two rule files with the same `id`
- **WHEN** the catalogue is validated
- **THEN** one line names both files and the id

### Requirement: A rule that can be checked says how it is fixed

A rule whose `check` is not `none` SHALL have a `fix`: the exact thing to do, written for the agent that will read it. A rule in the `directory` tier SHALL name a `scope`. (spec 7.6; owner's decision on fix messages, 4 December 2026)

#### Scenario: A checked rule with no fix

- **GIVEN** a rule file that names a check and has no `fix`
- **WHEN** the catalogue is validated
- **THEN** one line names the file and says the fix is missing

#### Scenario: A directory rule with no scope

- **GIVEN** a rule file in the `directory` tier with no `scope`
- **WHEN** the catalogue is validated
- **THEN** one line names the file and says the scope is missing

### Requirement: The always tier stays small

The catalogue's base set SHALL hold at most 25 rules in the `always` tier. (spec 7.6)

#### Scenario: A twenty-sixth always-read rule

- **GIVEN** a base set with 26 rules in the `always` tier
- **WHEN** the catalogue is validated
- **THEN** one line says the tier holds 26 and the limit is 25

### Requirement: The base set covers the conventions of a generated app

The catalogue SHALL hold a base set from which a generated app's `docs/conventions.md` is made, covering names, where code goes, the backend for the frontend, the server boundary, database changes, environments, outside services, errors and logs, dependencies, Git and testing. Each rule SHALL name a source, and a rule about Supabase, Vercel or Next.js SHALL give the date it was checked against current documentation. (FR-METH-001; spec 7.6)

#### Scenario: Every area has a rule

- **GIVEN** the base set
- **WHEN** its rules are grouped by the areas the product specification lists
- **THEN** every area has at least one rule

#### Scenario: A rule about a service with no date

- **GIVEN** a base rule whose source is a Supabase, Vercel or Next.js page and which has no `checked` date
- **WHEN** the catalogue is validated
- **THEN** one line names the file and says the date is missing
