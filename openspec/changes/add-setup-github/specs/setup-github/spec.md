# setup-github

## Purpose

The steps of set-up that take a person from no GitHub account, or no repository, to their app's code pushed to a repository their agent can work in.

## ADDED Requirements

### Requirement: Set-up walks the person through GitHub

Set-up SHALL take the person through GitHub in order: an account if they have none, a repository for the app, the agent's access to it, and the first push. Vercel's connection to the repository, which gives every change a preview, is made by the Vercel step of set-up. Each part SHALL first check whether it is already done. (FR-SCAF-009; spec 8.1; owner's decision, 4 December 2026)

#### Scenario: The person has no account

- **GIVEN** no sign-in to GitHub and a person who says they have no account
- **WHEN** set-up reaches the GitHub step
- **THEN** it exits 10 with the sign-up link and one action
- **AND** it does not create the account, accept terms or work around a human check

#### Scenario: Signed in, no repository

- **GIVEN** a sign-in to GitHub and an app with no repository
- **WHEN** set-up is run with `--yes`
- **THEN** a private repository is created for the app, the code is pushed, and its identity is written to `.plumbwell/project.json`

#### Scenario: The agent was opened in the app's repository

- **GIVEN** the app already sits in a GitHub repository the agent can push to
- **WHEN** set-up reaches the GitHub step
- **THEN** that repository is used and no other is created

#### Scenario: The name is taken

- **GIVEN** the person's account already has a repository of the app's name that is not this app
- **WHEN** set-up would create the repository
- **THEN** it exits 10 asking for another name, and nothing is overwritten

#### Scenario: No terminal to prompt in

- **GIVEN** a choice set-up needs, such as which account owns the repository, and no terminal
- **WHEN** set-up reaches it
- **THEN** it exits 10 with the choices and the flag that gives the answer, and does not wait

### Requirement: The repository is made only after the plan and a yes

Creating a repository and pushing to it SHALL be listed in set-up's plan, and SHALL NOT happen without `--yes`. Set-up SHALL never delete a repository, force a push or rewrite history. (conventions, section 4; spec 11.1)

#### Scenario: Run without --yes

- **GIVEN** an app with no repository
- **WHEN** `plumbwell setup` is run without `--yes`
- **THEN** the plan says a private repository will be created and the code pushed, and nothing is created

#### Scenario: The remote has other work

- **GIVEN** a repository that holds commits the app does not have
- **WHEN** the first push would be made
- **THEN** set-up stops with a plain failure and does not force the push

### Requirement: The agent can work in the repository

Set-up SHALL check that the agent can push a branch and open a pull request in the repository, and where it cannot, give the person the one step that grants it, said in the terms of the agent's own environment and naming no one agent's feature. (spec 4.1, 9.2; decision record 0011)

#### Scenario: The agent has no access

- **GIVEN** a repository the agent cannot push to
- **WHEN** set-up checks access
- **THEN** it exits 10 with one action that grants access and `verify` set to the `doctor` check for the repository

#### Scenario: Access is in place

- **GIVEN** a repository the agent can push to
- **WHEN** set-up checks access
- **THEN** the step is satisfied and nothing is asked of the person
