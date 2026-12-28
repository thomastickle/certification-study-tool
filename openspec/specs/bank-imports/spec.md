# Question bank imports

## Purpose

Bring version-2 JSON question banks into an authorized library with an explicit
review step and preserve the original source occurrences.

## Requirements

### Requirement: Validate bank format and preserve provenance

The importer SHALL accept version-2 banks within the 10 MiB file limit and
validate the entire file, including source metadata, reference uniqueness,
answer-text uniqueness under normalization and selection counts. It SHALL retain
source attribution and verification claims and flag missing study classification.

#### Scenario: Import a valid bank with unclassified questions

- **WHEN** a valid bank contains questions without study classification
- **THEN** the preview identifies them as unclassified and permits import
- **AND** stored source claims retain their original verification status

#### Scenario: Confirm a local browser file import

- **WHEN** a user confirms an import from a selected JSON file
- **THEN** the app stores the validated data locally in SQLite, leaves the selected file intact and keeps no separate file copy

#### Scenario: Reject a bank with an invalid record

- **WHEN** any question has invalid content or answer selection metadata
- **THEN** validation reports the problem and the library receives no partial import

### Requirement: Review and atomically confirm changes

The importer SHALL scope source identity to the exact provider, certification
code and source key. It SHALL match occurrences by source reference, using
content identity when a reference is absent. Browser previews SHALL be read-only
and issue expiring, single-use tickets bound to the account and destination.
Confirmation SHALL revalidate the preview against its input and library revision
and require explicit approval for changes to existing questions or source metadata.

#### Scenario: Reimport an edited bank

- **WHEN** an authorized user confirms a current preview and approves its changes
- **THEN** additions and approved changes commit together and omitted questions remain stored

#### Scenario: Reject a stale or unavailable review ticket

- **WHEN** the input or library revision changes, or the ticket is expired, consumed or used in the wrong account or library
- **THEN** confirmation fails and a fresh preview is required

### Requirement: Keep duplicates and reject conflicting keys

The importer SHALL compare normalized question text, unordered answer texts and
question type across occurrences. Matching content with agreeing keys SHALL
remain separately stored. Conflicting keys or required selection counts SHALL
block confirmation.

#### Scenario: A second source carries the same question

- **WHEN** a second source supplies matching content and answer semantics
- **THEN** the preview reports the duplicate and confirmation retains both occurrences

### Requirement: Preview and apply the curated bundle explicitly

`import:curated` SHALL require explicit bundle and prepared central database
paths, check the expected AWS CLF-C02 files and default to a dry run against a
temporary snapshot. Explicit apply SHALL commit the whole batch together and
require a separate interactive review for changes to existing records.

#### Scenario: Dry run or failed apply

- **WHEN** an operator previews the bundle, or apply encounters invalid content, a conflict or an unreviewed change
- **THEN** the destination receives no bank changes

#### Scenario: Missing destination

- **WHEN** the explicit destination has no prepared central database
- **THEN** even a dry run refuses the destination and creates no database there
