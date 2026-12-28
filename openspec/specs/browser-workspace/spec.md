# Browser workspace and appearance

## Purpose

Keep navigation, the certification picker and browser preferences consistent
while protecting unfinished work and verified account boundaries.

## Requirements

### Requirement: Scope study to the selected certification

The workspace SHALL offer a searchable picker of certifications with eligible
imported questions and remember the chosen provider/code pair for the account
in browser storage. Search aliases SHALL help discovery while preserving the
stored namespace. Practice, Due Review and Reports SHALL follow the selection.
Home SHALL show all tracked certifications and Library SHALL remain workspace-wide.

#### Scenario: Change track from Home or the picker

- **WHEN** the user changes certification while practice has unfinished work
- **THEN** the workspace waits for the required save and pause before switching scope
- **AND** the selected certification stays in place if the save or pause fails

### Requirement: Retire a replaced browser workspace

The browser SHALL bind its study client to the verified session account.
On focus, it SHALL retain the existing workspace when account and role still
match and retire it when either changes. Actions awaiting completion in an old
workspace SHALL stay bound to that workspace.

#### Scenario: A replacement login arrives during an old workspace action

- **WHEN** an operation started by the old workspace is still awaiting a save or recovery read
- **THEN** it cannot pause, save or otherwise dispatch through the replacement workspace's client

### Requirement: Remember local appearance and navigation controls

Settings SHALL offer System, Light and Dark themes and an independent palette.
System SHALL follow live browser appearance. Theme, palette and desktop sidebar
width and collapse state SHALL be browser-local. The desktop sidebar SHALL
support pointer and keyboard resizing, with labeled navigation on mobile.

#### Scenario: Change palette and reload

- **WHEN** a user selects another palette with a theme override and storage is available
- **THEN** the palette and theme persist independently across reloads on the same origin

#### Scenario: Appearance storage is unavailable

- **WHEN** the browser blocks local preference storage
- **THEN** theme changes still apply to the current page
