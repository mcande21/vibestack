# skill-checks

## Purpose

What is checked about a skill's file with no agent and no network, before every commit, so that a skill which cannot load, names something that does not exist, or speaks only to one agent never reaches a person's app.

## ADDED Requirements

### Requirement: Every skill's header and length are checked

`pnpm skills:check` SHALL read every skill under `skills` and `library` and fail unless its header parses and holds a name and a description; the name equals its folder's name, is lower case with single hyphens, is at most 64 characters, and for a skill under `skills` starts with `plumb-`; the description is 1 to 1,024 characters and says when to use the skill; and the file is under 500 lines. It SHALL be part of `pnpm check`. (spec 6.2, 7.1; `docs/conventions.md`, section 1)

#### Scenario: A skill's name differs from its folder

- **GIVEN** a skill whose header names it differently from its folder
- **WHEN** `pnpm skills:check` runs
- **THEN** it fails with one line naming the file and both names

#### Scenario: Every skill is well formed

- **GIVEN** skills that meet every rule
- **WHEN** `pnpm skills:check` runs
- **THEN** it prints how many skills it read and exits 0

#### Scenario: No skills yet

- **GIVEN** a `library` folder with no entry
- **WHEN** `pnpm skills:check` runs
- **THEN** it exits 0 and says it read none there

### Requirement: Everything a skill names exists

The check SHALL fail when a skill names a relative path that is not inside the skill, a `plumbwell` command or flag that is not in the command's own table, or another skill that is neither under `skills` nor in the lock file of outside skills. It SHALL read the command's table from the code and SHALL run nothing. (spec 5.2, 6.2; `docs/conventions.md`, section 3)

#### Scenario: A skill names a flag that was removed

- **GIVEN** a skill that tells the agent to run a `plumbwell` command with a flag the command no longer has
- **WHEN** `pnpm skills:check` runs
- **THEN** it fails and names the skill, the command and the flag

#### Scenario: A skill names a file it does not carry

- **GIVEN** a skill that points to a reference file missing from its folder
- **WHEN** `pnpm skills:check` runs
- **THEN** it fails and names the skill and the path

### Requirement: The routing table and the skills agree

The check SHALL fail when a skill under `skills` is missing from the routing table of the generated `AGENTS.md`, when the table names a skill that does not exist, or when a copy of a skill in the template or a plugin differs from its source. (spec 6.2, 7.1; FR-FLOW-001 is built elsewhere; `docs/conventions.md`, section 3)

#### Scenario: A new skill is not in the table

- **GIVEN** a new skill under `skills` and a routing table that does not name it
- **WHEN** `pnpm skills:check` runs
- **THEN** it fails and names the skill

#### Scenario: A copy was edited by hand

- **GIVEN** a copy of a skill in the template that differs from the source under `skills`
- **WHEN** `pnpm skills:check` runs
- **THEN** it fails and names both files

### Requirement: A skill speaks to every agent

The check SHALL fail when text that ships in a skill holds the name of one agent, a word on the list of features that belong to one agent, a header field only one agent understands, or key-shaped text. (spec 9.1; `docs/conventions.md`, section 7; decision records 0001 and 0011)

#### Scenario: A skill names one agent's folder

- **GIVEN** a skill that tells the agent to keep a secret in a folder only one agent has
- **WHEN** `pnpm skills:check` runs
- **THEN** it fails and names the skill, the line and the word

#### Scenario: A word on the list is needed

- **GIVEN** a skill that must name an agent, in a step only a person can do in a screen the agent cannot see
- **WHEN** the line carries the marker the check documents for an allowed exception
- **THEN** the check passes and counts the exception in its output
