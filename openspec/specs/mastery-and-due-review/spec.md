# Mastery and Due Review

## Purpose

Use completed attempts to track question-level mastery and schedule specific
retention checks.

## Requirements

### Requirement: Replay reliable evidence by question identity

The application SHALL derive identity from the exact certification namespace,
normalized question and answer content, type, correct answer text and selection
count. Replay SHALL use saved completed evidence in completion-time order with
attempt ID as the tie-breaker and count each identity at most once per attempt.
Unknown or invalid legacy evidence SHALL receive no mastery credit. A known
identity with an incomplete encounter SHALL prevent a later first-encounter label.

#### Scenario: A bank key changes after an attempt

- **WHEN** key or content changes create a different identity in the library
- **THEN** the completed attempt continues to contribute evidence for its saved identity

### Requirement: Recover mastery using confidence and study days

First-encounter confident success SHALL grant mastery. Recovery SHALL require
later confident successes and preserve the strongest outstanding requirement.
Every miss SHALL restart recovery from that New York study day. Skips and blank
confidence SHALL earn no recovery credit. Extra practice SHALL use weight three
and normal practice weight one.

#### Scenario: Recover after a correct but uncertain answer

- **WHEN** a correct answer records Educated Guess or Unsure confidence
- **THEN** it requires one or two later confident successes respectively, subject to any stronger outstanding requirement

#### Scenario: Two confident answers follow a miss on the same study day

- **WHEN** a question with a multi-day recovery requirement is answered correctly and confidently twice on one eligible later day
- **THEN** at most one recovery credit is earned on that day

#### Scenario: Set the recovery requirement after a wrong answer

- **WHEN** a wrong answer records Confident or blank, Educated Guess, or Unsure confidence
- **THEN** the miss requires at least three, two, or one later confident successes respectively, on separate days after the miss

### Requirement: Schedule and select identity-specific retention checks

Mastery SHALL schedule a check seven New York calendar days later and a second
fourteen calendar days after passing the first. Passing SHALL require a confident
correct answer on or after the due day. A wrong answer SHALL reset the retention
cycle into recovery. Due Review SHALL select up to 20 eligible due identities
oldest first with a 20-minute timer and SHALL report filter exclusions and
unavailable identities. It SHALL grade activity without a practice pass target.

#### Scenario: A due identity is unavailable or filtered out

- **WHEN** matching content is missing or excluded by the selected review filters
- **THEN** the obligation remains outstanding and the review does not substitute a different identity
