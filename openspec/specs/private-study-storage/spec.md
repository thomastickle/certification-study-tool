# Private study storage and evidence

## Purpose

Keep study data isolated by account and preserve authoritative saved history
through request work, bank changes and background maintenance.

## Requirements

### Requirement: Bind study storage to the verified owner

`STUDY_DB_PATH` SHALL select the prepared central database for accounts, hashed
sessions and shared content. Each provisioned account SHALL have one owner-marked
database in the configured private directory. Study requests SHALL open the
verified actor's compatible file for private content and all personal study
records, then close the connection after the request's work settles.

#### Scenario: Configure a retired separate accounts path

- **WHEN** the operator supplies `STUDY_ACCOUNTS_PATH`
- **THEN** startup rejects the setting and directs the operator to external conversion and the central path

#### Scenario: Two users have colliding local identifiers

- **WHEN** two accounts use the same private source or result ID
- **THEN** each verified user can access only their own private records, regardless of shared-content role

### Requirement: Retain snapshot authority and deletion provenance

Saved attempt snapshots SHALL be authoritative. Whole shared-bank deletion SHALL
append a durable provenance event in the same transaction. Personal stores
SHALL reconcile events through a persistent cursor. Whole private-bank deletion
SHALL annotate the owner's saved attempts atomically with the deletion. Historical
bank attribution SHALL use saved evidence and leave ambiguous legacy matches unknown.

#### Scenario: Reconcile a shared deletion after downtime

- **WHEN** a user reads study history after a shared bank was deleted while their file was idle
- **THEN** the deleted-bank provenance is applied without rewriting saved answers or scores
- **AND** replaying the event does not add another marker

### Requirement: Maintain reconstructible study evidence

Study reads SHALL derive current mastery and recency from validated completed
evidence. The compact per-attempt projection SHALL track snapshot mutations and
rebuild missing or invalid rows from the authoritative snapshot. Normal save and
projection writes SHALL share a transaction. Schema preparation remains external.

#### Scenario: A derived row is corrupt or missing

- **WHEN** a study read encounters invalid or missing derived evidence in a compatible database
- **THEN** it rebuilds from the saved attempt and preserves replay semantics
- **AND** failed reconstruction surfaces a failure instead of reporting an empty history

### Requirement: Recover and schedule upkeep per owner

Startup SHALL recover pending deadlines and reconciliation before listening.
While running, upkeep SHALL check known active-attempt and retention deadlines
on one-second ticks and discover and reconcile personal stores on a five-second
cadence. Work SHALL yield between owners after closing the personal connection,
coalesce overlapping passes and retry failed owners without stopping healthy ones.

#### Scenario: One owner has a damaged database

- **WHEN** an upkeep pass cannot open that owner's file
- **THEN** upkeep logs a sanitized failure, continues with other owners and retries later
