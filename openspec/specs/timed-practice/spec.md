# Timed practice

## Purpose

Provide scoped quizzes and exams with server-owned timing, recoverable work and
durable results.

## Requirements

### Requirement: Select by certification, mode and eligible bank

Practice SHALL offer 20-question, 20-minute quizzes and 65-question, 90-minute
exams. Selection SHALL honor explicit scope, bank, source-kind and question-type
filters, reject shortages or conflicting keys, suppress exact duplicates and
prefer official attribution for duplicates in mixed pools. Question and answer
order SHALL be shuffled.

#### Scenario: Start AWS CLF-C02 practice from selected banks

- **WHEN** the user starts an AWS CLF-C02 quiz or exam with enough unique eligible questions
- **THEN** the attempt stores the scope, mode, selected sources and a server deadline
- **AND** it uses domain quotas of 5/6/7/2 for quizzes and 16/19/22/8 for exams

#### Scenario: Select a generic certification scope

- **WHEN** a user selects another certification
- **THEN** its draws can include unclassified questions and use no AWS domain quotas

#### Scenario: Read a legacy attempt without a saved scope

- **WHEN** a legacy request or snapshot omits certification scope
- **THEN** the application uses the AWS CLF-C02 namespace

### Requirement: Save edits and guard workspace transitions

An active attempt SHALL support the required answer count, optional confidence
and a manual review flag. The browser SHALL save edits before question
navigation, the Actions menu, review and pausing. In-app transitions SHALL
settle pending operations and save and pause unfinished work before leaving.

#### Scenario: An answer save fails during navigation

- **WHEN** a user tries to navigate with local edits that fail to save
- **THEN** the browser keeps the edits and current context, offers retry and leaves the deadline running

#### Scenario: The pause fails or recovery is uncertain

- **WHEN** the browser cannot confirm the attempt's paused or recovered state
- **THEN** it retains the current workspace and shows feedback so the user can retry

#### Scenario: Leave the browser with active or uncertain work

- **WHEN** a user tries to reload or leave the site with active or uncertain work
- **THEN** the browser warns and only a pause accepted by the server freezes the timer

#### Scenario: Review answers during the final minutes

- **WHEN** the running attempt crosses a 10-minute or 2-minute warning threshold
- **THEN** both the question view and the pre-submit review can display the warning without shifting the content
- **AND** review shows answer completeness, confidence and the manual flag as separate indicators

### Requirement: Recover, pause and grade attempts on the server

The server SHALL allow one unfinished attempt per account, certification and
mode. Pause SHALL preserve remaining time and record available interval history;
resume SHALL restore that time. Repeated requests SHALL preserve the resulting
state. Expiry SHALL grade the latest saved answers, and submission SHALL return
one stored result. Exact selected sets earn credit and skipped or incomplete
sets score as misses. In-progress responses SHALL withhold correct answer keys.

#### Scenario: Recover after a restart

- **WHEN** the server restarts with a paused attempt and an overdue active attempt
- **THEN** the paused attempt retains its saved answers and remaining time
- **AND** the overdue attempt is scored from saved answers

#### Scenario: A user abandons unfinished work

- **WHEN** the user confirms abandon before the attempt completes
- **THEN** the unfinished attempt is discarded without a result or mastery credit

### Requirement: Restore recently deleted results

Deleting a completed result SHALL immediately exclude it from study evidence
and retain an undo entry for 48 hours. Undo SHALL restore the saved snapshot
and original completion time. Pending deletions SHALL survive restart, and the
server SHALL purge them when due. Explicit permanent deletion SHALL remain
available through the API.

#### Scenario: Restore a result before its deletion deadline

- **WHEN** the owner restores a pending result before the deadline
- **THEN** the original snapshot contributes to history and derived study evidence again
