# External database administration

## Purpose

Prepare, convert and maintain SQLite installations through operator-owned
commands with verified backups and readiness gates.

## Requirements

### Requirement: Prepare the current schemas externally

Database administration SHALL use the pinned standalone Flyway image and the
central and personal migration catalogs for schema creation. The current release
SHALL accept the managed V1 Flyway histories for the combined central and
owner-bound personal formats. Application startup SHALL validate the supported
format without applying migrations.

#### Scenario: Install a fresh Docker deployment

- **WHEN** the operator prepares a new staging directory and installs it into a new empty volume
- **THEN** the database artifacts are prepared outside the app image and the app opens the published deployment

### Requirement: Convert supported legacy installations into a new destination

Legacy conversion SHALL preflight explicit account, shared and fleet inputs
against frozen format contracts before writing the destination. It SHALL require
offline writer exclusion, verified backups and explicit owner attribution for
occupied unowned study records. It SHALL preserve supported identities, sessions,
roles, content and study history while keeping all originals intact. Publication
SHALL follow verification of the whole converted fleet.

#### Scenario: Convert a pre-private shared library

- **WHEN** supported pre-private shared v1 or v2 has an absent fleet
- **THEN** conversion treats the fleet as empty and leaves the missing input absent

#### Scenario: Convert a personal file from before evidence caching

- **WHEN** an unmanaged personal v4 file matches the historical contract with the entire evidence cache absent
- **THEN** conversion preserves its saved attempts and installs the current rebuildable cache

#### Scenario: Refuse unrecognized inputs before conversion

- **WHEN** preflight sees a foreign or unsupported schema, invalid owner or evidence, a linked input or an existing destination
- **THEN** it rejects the conversion before modifying inputs or publishing output

### Requirement: Provision from a verified personal template

Single-account and pending-account provisioning SHALL validate deployment
readiness, verify the trusted template and known account, and install the
owner-bound personal file without replacement. Existing files and concurrent
winners SHALL validate against the same owner and trusted migration history.

#### Scenario: Two jobs attempt to provision the same account

- **WHEN** a destination appears before a provisioning job can install its file
- **THEN** the job accepts the existing file only if it passes the same owner and template-history checks

### Requirement: Keep an interrupted maintenance fleet gated

Offline maintenance SHALL preflight the managed fleet, acquire exclusive
administrative ownership, make verified backups and record progress durably.
It SHALL keep the restart gate until the operation succeeds. The operator is
responsible for stopping and draining application and CLI writers.

#### Scenario: Maintenance fails after an earlier file succeeds

- **WHEN** the maintenance sequence fails partway through the fleet
- **THEN** earlier success records and backups remain available and the restart gate stays installed for recovery
