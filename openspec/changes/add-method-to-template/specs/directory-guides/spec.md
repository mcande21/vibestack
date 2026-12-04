# directory-guides

## Purpose

A short guide in every working directory of a generated app, so that an agent learns what a folder is for and what holds there before it works in it, and a check that keeps the guides true.

## ADDED Requirements

### Requirement: A guide in every working directory, held by a check

From the first day, every working directory in a generated app SHALL have a guide saying what the directory is for, its layout, its conventions and how to test there. `plumbwell guides check` SHALL fail when a working directory has no guide, when a guide lacks one of its sections, or when a guide names a path or a skill that does not exist. (FR-METH-003; spec 7.6)

#### Scenario: A new app passes

- **GIVEN** an app just scaffolded
- **WHEN** `plumbwell guides check` is run
- **THEN** it exits 0

#### Scenario: A new feature folder with no guide

- **GIVEN** a folder added under `src/features` with no guide
- **WHEN** `plumbwell guides check` is run
- **THEN** it exits 1
- **AND** names the folder and says to add its guide

#### Scenario: A guide names a file that was moved

- **GIVEN** a guide naming a path that no longer exists
- **WHEN** `plumbwell guides check` is run
- **THEN** it exits 1 and names the guide and the path

#### Scenario: A guide with a section missing

- **GIVEN** a guide with no section on how to test there
- **WHEN** `plumbwell guides check` is run
- **THEN** it exits 1 and names the guide and the missing section

#### Scenario: A run with no terminal to prompt in

- **GIVEN** standard input that is not a terminal
- **WHEN** `plumbwell guides check --json` is run
- **THEN** it asks nothing and prints one JSON document with a `problems` list

### Requirement: A guide stays short

`plumbwell guides check` SHALL fail when a directory guide is 150 lines or more, or the root guide is 200 lines or more. (spec 7.6)

#### Scenario: A guide that has grown too long

- **GIVEN** a directory guide of 160 lines
- **WHEN** `plumbwell guides check` is run
- **THEN** it exits 1 and gives the guide, its length and the limit
