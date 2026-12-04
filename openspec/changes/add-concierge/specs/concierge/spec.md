# concierge

## Purpose

How a step only a person can do (an account, a sign-in, a click) is asked for in one small exact message, and checked afterwards by the agent, not by asking the person whether it worked.

## ADDED Requirements

### Requirement: The account concierge

The `plumb-concierge` skill SHALL detect a missing GitHub, Supabase or Vercel account or sign-in, give the exact link, start with GitHub and recommend signing in to the other two with it, and check the result itself. (FR-CONC-001; spec 5.2, 6.3)

#### Scenario: No accounts at all

- **GIVEN** `doctor` reports that GitHub, Supabase and Vercel are all not signed in
- **WHEN** the concierge is used
- **THEN** it asks for GitHub first, with its exact link
- **AND** it does not mention the other two until GitHub is checked

#### Scenario: A command stops for a person

- **GIVEN** a command that exited 10 with a human-action payload
- **WHEN** the concierge renders it
- **THEN** the message carries the payload's `say` and `url`
- **AND** after the person replies, the agent runs the payload's `verify`, then its `then`

#### Scenario: The person says done but it is not

- **GIVEN** the person replies "done"
- **WHEN** the check still reports the step as not done
- **THEN** the agent says so in one plain sentence, gives the one thing to try, and does not go on as if it were done

#### Scenario: Someone else opens the repository

- **GIVEN** a linked project with no sign-ins in this environment
- **WHEN** the concierge is used
- **THEN** it walks through the sign-ins only and proposes creating nothing

### Requirement: The person's own steps stay the person's

The concierge SHALL NOT create an account, accept terms, enter payment details or work around a human check for the person. (spec 11.1)

#### Scenario: A page asks for something only the person may do

- **GIVEN** a sign-up page with terms to accept, a payment form or a human check
- **WHEN** the agent could reach the page itself
- **THEN** it does not act on it; it asks the person to

### Requirement: Every message follows the voice rules

Every concierge message SHALL ask for one action only; say what the person will see; include the exact address; say how long it takes and what happens next; use no jargon without a short gloss the first time; never show a stack trace as the message, offering the technical details instead; and end with what to reply. (FR-CONC-007; spec 6.4)

#### Scenario: Three things are needed

- **GIVEN** three steps the person must do
- **WHEN** the concierge speaks
- **THEN** the message asks for the first only, and the next comes after the first is checked

#### Scenario: A command failed

- **GIVEN** a command that failed with technical output
- **WHEN** the concierge tells the person
- **THEN** it says in one plain sentence what happened and the one thing to do next, and offers the technical details without showing them

#### Scenario: A message with no link or no reply line

- **GIVEN** a draft message that sends the person to a website without its exact address, or does not say what to reply
- **WHEN** it is checked against the voice rules
- **THEN** it does not pass until both are there

### Requirement: The concierge names outcomes, not one agent's features

The skill SHALL be a published Agent Skill that needs nothing only one agent has. For what the agent's environment manages (opening a link for the person, a sign-in to a service, where a secret is kept) it SHALL say what is wanted and tell the agent to use its environment's own way, and SHALL name no agent or agent's feature. (decision records 0001 and 0011; spec 3.3)

#### Scenario: A sign-in in a cloud agent and on a laptop

- **GIVEN** the same sign-in step in two different environments
- **WHEN** the concierge asks for it
- **THEN** the skill's text is the same in both, and each agent uses its own way to sign in

#### Scenario: The skill names one agent's feature

- **GIVEN** a draft of the skill that names one agent's settings page
- **WHEN** it is reviewed against this requirement
- **THEN** the line is rewritten to name the outcome before the change is accepted

### Requirement: A vendor's bundle is offered, never required

Where the person's agent supports a vendor's bundle of skills and connections, the concierge SHALL offer to install it once, after the pinned pieces work, and SHALL go on without it if the person declines or the agent has no such thing. (spec 7.2; owner's decision D4, 4 December 2026)

#### Scenario: The agent has no bundles

- **GIVEN** an agent with no plugin system
- **WHEN** set-up finishes
- **THEN** nothing is offered and nothing is missing

#### Scenario: The person declines

- **GIVEN** the offer was made and declined
- **WHEN** a later session starts
- **THEN** it is not offered again
