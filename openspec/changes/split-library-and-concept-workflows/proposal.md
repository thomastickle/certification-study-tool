# Proposal

## Why

Library browsing, deletion and JSON import review share one large view, making
the import workflow and its dependencies hard to trace. Issue #66 identifies
import review and confirmation as the first useful extraction, which gives the
later PDF discovery work in #73 a clear entry point.

## What Changes

- Extract the JSON import review panel and the state and handlers for file
  selection, preview, approval, refresh and confirmation. Keep the existing
  entry points, controls, messages and keyboard behavior.
- Keep the import workflow bound to the current library view and its verified
  workspace. Preserve management permissions, the shared import/delete busy
  state, failure and retry behavior, and post-import refreshes.
- Identify three follow-ups for issue #66 covering browsing, the deletion
  workflow, and concept viewing, editing and moderation. PDF discovery can
  proceed independently of those follow-ups. PDF extraction and visual redesign
  are outside this change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The extraction preserves the behavior specified by `bank-imports`,
`question-libraries`, `browser-workspace`, `reviewed-concepts` and
`private-study-storage`.

## Impact

The implementation is scoped to `src/web/features/library/LibraryPage.tsx`,
the extracted frontend import units and focused regression coverage. It reuses
the workspace-bound library API, the current React and CSS controls, and
existing server authorization, ticket handling and storage.

[GitHub issue #66](https://github.com/thomastickle/certification-study-tool/issues/66)
