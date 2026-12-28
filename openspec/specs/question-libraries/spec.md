# Shared and private question libraries

## Purpose

Let users browse and manage bank content within their authorized library and
study from shared and personal content together.

## Requirements

### Requirement: Separate library views and mutation permissions

Library SHALL open to My private library and offer a Shared library view.
Every signed-in user SHALL be able to browse shared banks and manage banks and
reviewed concept groups in their own provisioned private library. Shared-content
mutations SHALL require the verified administrator role. Switching views SHALL
reset the previous view's selection and import preview.

#### Scenario: A student opens the shared library

- **WHEN** a signed-in student switches to Shared library
- **THEN** the page displays shared content and the server refuses shared mutations by that student
- **AND** the prior private selection and import preview are discarded

### Requirement: Browse source occurrences

Library SHALL list source banks, provide case-insensitive search by question
text, reference, study area or topic, and paginate results in groups of 25.
Question details SHALL show choices, correct answers, explanations and available
source attribution. Practice SHALL distinguish shared and private bank IDs even
when their local numeric IDs collide.

#### Scenario: A user has the same bank key in both libraries

- **WHEN** the user browses or selects a bank in the combined practice view
- **THEN** shared and private occurrences remain separate and practice labels the bank's library

### Requirement: Delete only the selected content

The Library UI SHALL require confirmation for deleting a question occurrence or
its whole source. A question deletion SHALL leave duplicates in other sources
available. A whole-bank deletion SHALL preserve saved answers and scores and
record deletion provenance for affected snapshots.

#### Scenario: Delete a bank used in a saved attempt

- **WHEN** an authorized user confirms the bank deletion
- **THEN** that bank and its current occurrences are removed from the library
- **AND** affected attempts retain their answers and scores and show the bank-deletion indicator after reconciliation
