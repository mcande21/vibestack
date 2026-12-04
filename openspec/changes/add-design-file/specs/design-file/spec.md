# design-file

## Purpose

One file states a generated app's look. The stylesheet's theme is generated from it, so the person, the agent and the code share one source.

## ADDED Requirements

### Requirement: DESIGN.md is the source of the theme

A generated app SHALL have `DESIGN.md` at its root in the DESIGN.md format, holding colours, type, radius and spacing as tokens with the reasons for them. `plumbwell design build` SHALL write the stylesheet's theme tokens from it, for light and for dark, into a marked part of the stylesheet that is not edited by hand. (FR-UI-002; spec 7.5)

#### Scenario: The file changes

- **GIVEN** a generated app whose `DESIGN.md` has a new primary colour
- **WHEN** `plumbwell design build` is run
- **THEN** the light and the dark theme tokens in the stylesheet carry the new colour
- **AND** nothing outside the marked part of the stylesheet changes

#### Scenario: Light and dark

- **GIVEN** a generated app
- **WHEN** the person switches between light and dark
- **THEN** every token has a value in both

#### Scenario: The file cannot be read

- **GIVEN** a `DESIGN.md` with a token that has no value
- **WHEN** `plumbwell design build --json` is run
- **THEN** it exits 1 with one JSON document naming the token and the line
- **AND** the stylesheet is left as it was

#### Scenario: The stylesheet is out of step

- **GIVEN** a `DESIGN.md` changed without the build being run
- **WHEN** `plumbwell design build --check` is run
- **THEN** it exits 1 and says to run `plumbwell design build`

### Requirement: The look is chosen with plain questions

`plumbwell design init` SHALL write `DESIGN.md` from the app's name, who it is for, the tone and a colour. When any answer is missing it SHALL use a neutral value for it, and when all are missing it SHALL write a neutral look. It SHALL NOT overwrite an existing `DESIGN.md` without `--yes`. (FR-UI-003; spec 7.5)

#### Scenario: Four answers

- **GIVEN** a new app
- **WHEN** `plumbwell design init` is run with a name, an audience, a tone and a colour
- **THEN** `DESIGN.md` is written with tokens that follow from them and the theme is built

#### Scenario: The person skips the questions

- **GIVEN** a new app and no answers
- **WHEN** `plumbwell design init` is run
- **THEN** `DESIGN.md` is written with the neutral look and the command exits 0

#### Scenario: A run with no terminal to prompt in

- **GIVEN** standard input that is not a terminal and no answers given as flags
- **WHEN** `plumbwell design init` is run
- **THEN** it writes the neutral look and exits 0
- **AND** it does not wait

#### Scenario: A colour that cannot be used

- **GIVEN** a colour answer that is not a colour
- **WHEN** `plumbwell design init --json` is run
- **THEN** it exits 1 and says in one plain sentence what a colour looks like

#### Scenario: A look already chosen

- **GIVEN** an app that already has a `DESIGN.md`
- **WHEN** `plumbwell design init` is run without `--yes`
- **THEN** the file is not changed and the command says how to replace it
