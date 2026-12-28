# Study reports and saved results

## Purpose

Explain practice activity, scores and mastery using saved evidence, and let users
export that evidence locally.

## Requirements

### Requirement: Report completed evidence in the selected scope

Reports SHALL filter by exact provider/code, practice mode and completion time,
with all-time, 7-day, 30-day and 90-day views. Aggregate score SHALL be total
correct divided by total appearances, counting skips as misses. Detailed
answered accuracy SHALL use answered questions only. Daily charts SHALL use UTC
and distinguish daily score from cumulative correct-answer activity. The 80%
quiz and exam target SHALL use the unrounded ratio and exclude Due Review.

#### Scenario: Reports contain an all-skipped attempt

- **WHEN** an all-skipped completed attempt falls in the selected report filters
- **THEN** its score is zero and its answered accuracy is unmeasured
- **AND** a day with no questions has no measured daily score

### Requirement: Distinguish activity, unique coverage and current mastery

Reports SHALL count repeat appearances in activity and deduplicate reliable
identities for coverage. Current mastery SHALL use lifetime history for those
identities within the certification. Reports SHALL label unknown evidence
separately and qualify recommendations using the current report filter.

#### Scenario: A CLF-C02 domain lacks enough distinct answers

- **WHEN** any domain has fewer than ten distinct answered questions or two contributing completed attempts in the report filter
- **THEN** the report explains the evidence gap and does not rank a weakest domain

#### Scenario: A certification has no mapped blueprint

- **WHEN** the selected certification uses generic practice
- **THEN** the report shows its saved topic activity without AWS domain coverage or rankings

### Requirement: Keep reviews and exports tied to saved snapshots

Completed results SHALL retain saved choices, scoring, confidence, manual flags,
classifications, timing and provenance. The UI SHALL offer individual answer
review and local Markdown exports for a completed attempt or filtered aggregate.
Timing SHALL distinguish elapsed, actively studying and paused time and mark
incomplete legacy pause history as unrecorded. Aggregate output SHALL omit
question text, answers, keys and internal identities.

#### Scenario: View results after a bank was deleted

- **WHEN** a saved attempt used a now-deleted bank with recorded provenance
- **THEN** its review and new export retain the original scoring and identify the deleted bank

#### Scenario: Export a report

- **WHEN** a user downloads or copies a completed result or aggregate Markdown report
- **THEN** the app produces the artifact locally without sending it to an external service
