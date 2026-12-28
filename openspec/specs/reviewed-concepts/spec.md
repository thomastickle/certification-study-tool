# Reviewed concept groups

## Purpose

Let users deliberately group alternate questions and prefer useful variation in
ordinary practice while retaining question-level study evidence.

## Requirements

### Requirement: Require explicit group review

Library SHALL suggest groups of distinct variations sharing a complete study
area and topic within the same certification and library. Only explicit
activation SHALL create a live group. Users with mutation access SHALL be able
to create, rename, replace members, dismiss a candidate or delete a group.
Membership SHALL use reviewed content-and-key identities, and mutations SHALL
reject stale or out-of-scope member submissions.

#### Scenario: Activate part of a suggestion

- **WHEN** a reviewer approves a named subset with current membership tokens
- **THEN** only the selected identities join the group and remaining eligible variations can still be suggested

#### Scenario: Rename a group with unavailable members

- **WHEN** an authorized reviewer chooses to rename without replacing membership
- **THEN** all reviewed identities remain attached, including unavailable members

### Requirement: Prefer reviewed variations within eligible draws

Normal quiz and exam selection SHALL prefer less recently completed direct
siblings and try to spread draws across groups within the same domain and
practice priority. It SHALL retain source/type filters, quotas and exact
duplicate suppression. Due Review SHALL select actual due identities, and saved
attempts SHALL keep the concept labels recorded at selection.

#### Scenario: A grouped question has an eligible unseen sibling

- **WHEN** a normal draw can substitute the sibling at the same domain and priority
- **THEN** the selector prefers the unseen variation and preserves the existing draw constraints

#### Scenario: A reviewer changes a group after scoring

- **WHEN** a group used by a saved attempt is edited or deleted
- **THEN** the attempt continues to show its saved group labels
