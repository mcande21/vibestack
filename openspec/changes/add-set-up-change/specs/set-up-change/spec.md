# set-up-change

## Purpose

The OpenSpec change a new app arrives with: its own set-up, written so that the chores have reasons and the person sees a whole change before their first feature.

## ADDED Requirements

### Requirement: A new app's first change is its own set-up

A generated app SHALL arrive with one open OpenSpec change, `set-up-project`, whose tasks are the set-up steps in order, each one `plumbwell` command or one concierge step. A task SHALL be ticked only from what `plumbwell doctor` finds. When the last task is done the agent SHALL archive the change, so that the app's specs hold how it is hosted and configured and how accounts work. (FR-METH-005; spec 7.5, 8.1; decision record 0004)

#### Scenario: A new app

- **GIVEN** an app just made from the template
- **WHEN** its open changes are listed
- **THEN** there is exactly one, `set-up-project`, and it passes validation

#### Scenario: A step is done

- **GIVEN** the GitHub step has been completed
- **WHEN** `doctor` reports its checks as passing
- **THEN** the GitHub task is ticked

#### Scenario: A step is claimed but not true

- **GIVEN** a session in which the agent believes a step was done
- **WHEN** `doctor` does not report it as passing
- **THEN** the task stays unticked and the agent goes on from `doctor`'s next step

#### Scenario: A ticked step stops being true

- **GIVEN** a ticked task whose service has since been disconnected or paused
- **WHEN** a session starts and `doctor` reports it
- **THEN** the agent says in one plain sentence what changed and gives the one step that mends it, and does not archive the change

#### Scenario: Run with no terminal to prompt in

- **GIVEN** a step that needs the person and no terminal to prompt in
- **WHEN** its command is run
- **THEN** it exits 10 with the human-action payload, and the task stays unticked until `doctor` passes it

#### Scenario: The last task is done

- **GIVEN** every task ticked and `doctor` reporting all checks passing
- **WHEN** the person has signed up in their live app
- **THEN** the agent archives the change and asks what to build

### Requirement: The proposal says what each service is for and what it costs

The proposal of `set-up-project` SHALL say in plain words what GitHub, Supabase and Vercel are each for in this app and what each costs, including that two databases use both free Supabase projects. It SHALL quote a price or a limit only with a link to the page it came from. (spec 7.5, 8.1, 10)

#### Scenario: A person asks why a service is needed

- **GIVEN** the open set-up change
- **WHEN** the agent summarises it
- **THEN** each service has one plain sentence saying what it is for and what it costs

#### Scenario: A price has no source

- **GIVEN** a draft of the proposal that states a number with no link
- **WHEN** it is reviewed against this requirement
- **THEN** the number is removed or given its source before the change is accepted
