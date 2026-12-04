# conventions-build

## Purpose

Assembling a generated app's rule set from its rule files, the same way every time, and failing when the assembled files are stale or too long to be followed.

## ADDED Requirements

### Requirement: Build the rule set from the catalogue

`plumbwell conventions build` SHALL read the app's rule files, one rule per file, and write the index of always-read rules to `docs/conventions.md`, each directory rule to the "Conventions" section of its directory's guide, and every rule's body to the conventions skill's `references` folder. The same rule files SHALL always give the same output, and a check SHALL fail when the written files are stale or over budget, as the next requirement sets out. (FR-METH-007; spec 7.6)

#### Scenario: A build from the base set

- **GIVEN** a generated app with the base rule files
- **WHEN** `plumbwell conventions build` is run
- **THEN** `docs/conventions.md` lists the summary of every always-read rule
- **AND** each directory guide's "Conventions" section lists the rules scoped to it
- **AND** the body of every rule is in the conventions skill's `references` folder
- **AND** it exits 0

#### Scenario: Two builds in a row

- **GIVEN** a build that has just been run
- **WHEN** it is run again with no rule file changed
- **THEN** no file changes

#### Scenario: A rule scoped to a directory with no guide

- **GIVEN** a `directory` rule whose scope has no guide
- **WHEN** the build is run
- **THEN** it exits 1, writes nothing, and names the rule and the missing guide

#### Scenario: A run with no terminal to prompt in

- **GIVEN** standard input that is not a terminal
- **WHEN** `plumbwell conventions build --json` is run
- **THEN** it asks nothing and prints one JSON document listing the files written

### Requirement: The stale and budget check

`plumbwell conventions build --check` SHALL write nothing and SHALL fail when a written file differs from what the build would write, when the always tier holds more than 25 rules, when the root guide is 200 lines or more, or when a directory guide is 150 lines or more. (spec 7.6)

#### Scenario: A rule changed and the build not run

- **GIVEN** a rule file whose summary was edited after the last build
- **WHEN** `plumbwell conventions build --check` is run
- **THEN** it exits 1
- **AND** names the stale file and says to run `plumbwell conventions build`

#### Scenario: Over budget

- **GIVEN** rule files with 26 rules in the always tier
- **WHEN** `plumbwell conventions build --check` is run
- **THEN** it exits 1 and says the tier holds 26 and the limit is 25

### Requirement: Built files are marked and only the marked part is replaced

Every file or section the build writes SHALL carry a mark saying it is generated, from what, and by which command. In a guide, the build SHALL replace only the marked section and leave the rest of the file as it was. (spec 7.6, 7.7)

#### Scenario: A guide with the person's own text

- **GIVEN** a directory guide holding a marked "Conventions" section and other sections the person's agent wrote
- **WHEN** the build is run
- **THEN** only the marked section changes

#### Scenario: A guide whose marks were removed

- **GIVEN** a directory guide that should receive rules and has no marked section
- **WHEN** the build is run
- **THEN** it exits 1 and says which guide lacks the marked section and how to put it back
