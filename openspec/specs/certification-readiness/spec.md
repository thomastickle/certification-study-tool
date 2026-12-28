# Certification readiness and earned credentials

## Purpose

Summarize study evidence per certification and display self-reported credentials
independently of readiness.

## Requirements

### Requirement: Track certifications and label evidence appropriately

Home SHALL group tracks by provider and exact certification code, drawing from
available banks, supported completed history and earned credentials. AWS CLF-C02
SHALL use its mapped blueprint; other tracks SHALL use a general practice estimate.
Insufficient evidence SHALL produce a neutral state with specific deficits.

#### Scenario: View a generic track or a track whose bank was deleted

- **WHEN** Home has supported evidence for a track without a mapped blueprint or current bank
- **THEN** it retains the track and uses that track's own evidence and assessment type

### Requirement: Assess varied recent evidence

Readiness SHALL use a rolling 30-day window with at least 20 distinct answered
identities per CLF-C02 domain or 80 overall for generic tracks. It SHALL use the
lowest qualifying uninterrupted 65-question, 90-minute exam score from each of
the latest three New York study days with qualifying exams. Each later assessed
exam SHALL contain at least 13 questions new to the assessment series.

#### Scenario: Multiple exam attempts occur on the same study day

- **WHEN** two qualifying exams fall on one assessed day
- **THEN** that day counts once and its lowest qualifying score is selected

### Requirement: Explain readiness scores and confidence gates

The readiness score SHALL be the rounded-down blend of 50% assessed exam
average, 25% current mastery and 25% weakest-domain score or generic overall
score. Red SHALL be below 80 and yellow 80 through 89. Green SHALL require
90 or higher for mastery, each assessed exam and each relevant performance
score. The displayed details SHALL explain the components and any cap.

#### Scenario: A high blended score has a weak component

- **WHEN** a qualifying track blends to 90 or higher but falls below a green component threshold
- **THEN** the readiness score is capped at 89 and the UI explains the unmet threshold

### Requirement: Record earned credentials separately

The owner SHALL be able to mark or unmark earned credentials on tracked
certifications. An earned credential SHALL show a persistent star and SHALL
have no effect on readiness, mastery, scheduling or provider ready counts.

#### Scenario: Unmark an earned-only track

- **WHEN** a credential is unmarked and no bank or supported history tracks that certification
- **THEN** the track disappears from Home
