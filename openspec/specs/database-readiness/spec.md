# Database readiness

## Purpose

Keep application startup and study requests dependent on databases prepared by an
operator, so the server does not create, migrate, or repair storage during use.

## Requirements

### Requirement: Publish readiness after fresh preparation

External initialization SHALL prepare a supported central database, a personal
database template, and an empty personal database directory in a new destination.
It SHALL publish `READY` and clear the restart block only after preparation
succeeds.

#### Scenario: Initialize a new destination

- **WHEN** the operator initializes a destination that does not exist and preparation succeeds
- **THEN** the central database, personal template, and empty personal database directory are available
- **AND** `READY` contains exactly `1` followed by a newline and `RESTART_BLOCKED` is absent

#### Scenario: Preparation fails after reserving the destination

- **WHEN** initialization fails after it has reserved the destination and installed the restart block
- **THEN** the destination retains `RESTART_BLOCKED` and has no published `READY` file

#### Scenario: Initialize an existing destination

- **WHEN** the operator tries to initialize an existing destination
- **THEN** initialization refuses to reuse it and leaves its contents intact

### Requirement: Require a prepared deployment before startup

The server SHALL start only with a compatible central database in a prepared
deployment. It SHALL require a regular, non-symlink `READY` file containing
exactly `1` followed by a newline and SHALL refuse startup if any
`RESTART_BLOCKED` entry exists at the deployment root.

#### Scenario: Readiness marker is invalid

- **WHEN** `READY` is missing, is a symlink, or has different contents
- **THEN** the server refuses to open the central database for use

#### Scenario: Restart is blocked

- **WHEN** the deployment has a `RESTART_BLOCKED` entry, including a dangling symlink
- **THEN** the server refuses to start even if `READY` is valid

#### Scenario: Central database is missing or incompatible

- **WHEN** the readiness markers allow startup but the central database is missing or has an unsupported schema
- **THEN** the server refuses to start without creating or repairing the database

### Requirement: Provision personal databases outside the server

Personal databases SHALL be provisioned through external administration for a
registered account. Sign-in and study requests SHALL leave unprovisioned personal
database paths absent.

#### Scenario: Account signs in before provisioning

- **WHEN** a verified user signs in on a multi-user deployment before their personal database is provisioned
- **THEN** sign-in succeeds and creates no personal database

#### Scenario: Study request needs an unprovisioned personal database

- **WHEN** the signed-in user requests study data that requires their unprovisioned personal database
- **THEN** the server responds with HTTP 503 and guidance about provisioning
- **AND** the personal database and any missing parent directory remain absent
