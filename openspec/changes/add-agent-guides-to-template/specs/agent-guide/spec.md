# agent-guide

## Purpose

The `AGENTS.md` in a generated app: the one file every agent reads first, holding the rules that apply everywhere and sending each kind of request to the right process.

## ADDED Requirements

### Requirement: A constitution every agent reads

A generated app SHALL have an `AGENTS.md` at its root that states the architecture rules, the safety rules, where things go and when to stop and ask, and a `CLAUDE.md` beside it that only imports it. The safety rules SHALL list what needs the person's yes each time and what is never done, as the product specification's section 11.1 gives them. (FR-FLOW-001; spec 7.1, 7.3, 11.1)

#### Scenario: A new app

- **GIVEN** an app just made from the template
- **WHEN** its root is listed
- **THEN** `AGENTS.md` is there with the architecture rules, the safety rules, where things go and when to stop and ask
- **AND** `CLAUDE.md` holds one line that imports it

#### Scenario: A request the rules forbid

- **GIVEN** an agent that has read the guide
- **WHEN** a task would drop a table, spend money, or put a secret in a message
- **THEN** the guide tells it to stop: to ask for a yes for the first two, and never to do the third

#### Scenario: The guide grows too long

- **GIVEN** a guide of 200 lines or more
- **WHEN** the template is checked
- **THEN** the check fails and says the guide must be shortened or a rule moved to the conventions

### Requirement: A session starts from what is true

The guide SHALL open by telling the agent to run `plumbwell doctor --json --quick` and to begin from the one next step it reports. (spec 5.5)

#### Scenario: A session begins

- **GIVEN** a new session in a generated app
- **WHEN** the agent reads the guide
- **THEN** the first instruction it meets is to run the quick `doctor` and act on its next step

#### Scenario: The command is missing

- **GIVEN** an app whose packages are not installed
- **WHEN** the agent cannot run `plumbwell`
- **THEN** the guide tells it to install the app's packages and try again, and not to guess the app's state

### Requirement: Every kind of request is routed

The guide SHALL hold a table that names, for each kind of request, the skills to load in order: new behaviour, something broken, a small fix, a question about set-up, a service to add, shipping or undoing, and anything that needs an account, a key or a click. The person SHALL never need to type a command to get the right process. (FR-FLOW-010; spec 6.2)

#### Scenario: A request for new behaviour

- **GIVEN** the person says "I want to add" something
- **WHEN** the agent consults the table
- **THEN** it is sent to brainstorm, then to propose an OpenSpec change, before any code

#### Scenario: A request that matches no row

- **GIVEN** a request the table does not cover
- **WHEN** the agent consults the table
- **THEN** the guide tells it to ask the person one plain question about what they want, and not to pick a process by guessing

#### Scenario: The table names a skill that is not installed

- **GIVEN** a row naming a skill that is not in `.agents/skills/`
- **WHEN** the template is checked
- **THEN** the check fails and names the row and the missing skill

### Requirement: The guide names outcomes, not one agent's features

Nothing in the guide SHALL depend on a feature only one agent has, and it SHALL name no agent, button, file or command of one agent's environment. For what the agent's environment manages (secrets, a web preview, sign-ins, permissions) it SHALL say what is wanted and tell the agent to use its environment's own way. (spec 3.3; decision records 0001 and 0011)

#### Scenario: The person should see the running app

- **GIVEN** an agent in any supported environment
- **WHEN** the guide tells it to show the person the app
- **THEN** the wording is to show it the way its environment shows a web preview, with no agent named

#### Scenario: A line names one agent's feature

- **GIVEN** a draft of the guide that names one agent's settings page
- **WHEN** it is reviewed against this requirement
- **THEN** the line is rewritten to name the outcome before the change is accepted
