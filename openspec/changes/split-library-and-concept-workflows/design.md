# Design

## Context

`LibraryPage.tsx` defaults to the private library and keys `LibraryView` by
visibility. The view owns import review, browsing and deletion. It uses one
`run` function for bank mutations and a shared refresh counter for sources,
questions and `ConceptPanel.tsx`. `App.tsx` passes a separate certification
catalog refresh through `onLibraryChange`.

`SessionGate.tsx` keys the workspace provider by generation. A focus check for
the same account and role keeps the workspace. A changed account or role
invalidates the old client. `use-library-api.ts` captures that client and the
original visibility. `api.ts` checks the client before dispatch and after
awaiting the response and its body. The OpenSpec baseline already defines
owner-scoped library management, destination-bound review tickets, workspace
retirement, explicit concept review and deletion provenance.

## Goals / Non-Goals

**Goals**

- Make file preparation, preview and confirmation readable as one workflow.
- Make the interactions with view lifetime, deletion and the catalog explicit.

**Non-Goals**

- PDF parsing, upload formats, network contracts, server rules, storage and
  appearance are outside this extraction. Browsing, deletion and concept
  refactors are follow-up work.

## Decisions

### Extract the review UI and keep its state at view lifetime

Add a focused `LibraryImportPanel` for the labeled file input, preview counts,
warnings, stored/incoming comparisons, approval and action controls. Keep the
panel markup and CSS classes. A narrow `useLibraryImport` hook called from
`LibraryView` owns filename, parsed bank, preview, approval and the choose,
refresh and confirm handlers. The page still owns both entry points and the
panel toggle. Hosting the hook in the view keeps the draft across Close import
and reopen, including a request that completes while the panel is closed. A
hook hosted inside the conditionally rendered panel would lose that draft.

Keep the existing view-level `run`, busy state and page alert/status. The hook
can use the bound API and report a successful result through one callback. The
view uses the result to show the existing imported/updated/skipped notice,
reset pagination to page one, reload sources, questions and concepts, and
await the workspace catalog refresh. Successful deletion still clears the
active import preview through a narrow invalidation call. That deletion
retains its own notice, dialog cleanup, source deselection when applicable and
the same reload path. Independent mutation state in each panel would change
which controls are disabled and when messages clear.

### Preserve visibility and workspace ownership

Keep the existing keyed mounts and scope each request, including a preview
started after an asynchronous file read, to the API captured at action start.
Finishing work for a discarded view cannot replace the active view's draft,
selection, dialog, busy state, error or notice, including after switching back
to the original visibility. A mutation already dispatched may commit to its
original destination. A successful commit that finishes after a visibility
switch still refreshes the combined certification catalog in the same active
workspace. View-local reloads belong to the original mount. Workspace
replacement uses the existing invalidation checks so the old response cannot
notify, expire or dispatch through the replacement workspace. Handling these
lifetimes with the existing keys and client avoids introducing another
request manager.

Keep the permission decision at the view boundary. Students and admins can
manage their own private banks and concept groups. In the shared library,
admins can manage content and students can browse. Server checks still govern
every mutation and verify the ticket's account and destination.

### Keep explicit recovery and native controls

Choosing a file clears the previous review and resets the native input so the
same file can be selected again. A failed initial preview shows the page error
and allows reselection. A failed confirmation leaves the bank and preview
available. Refresh preview uses the parsed bank, clears approval at the start
and replaces the ticket only on success. A failed refresh leaves the previous
preview visible and the error available for dismissal. Expired, consumed or
stale tickets require a fresh preview under the existing server rules. Retain
the explicit approval for question and metadata changes and disabled
confirmation for conflicts or an unchanged bank. Automatic refresh or replay
would change review and recovery behavior.

Keep `aria-expanded` on the import toggle, the native chooser, disclosure
summaries, approval checkbox, disabled states and busy announcement. The page
continues to use its native deletion dialog, including Cancel autofocus,
Escape handling while idle and the busy Escape guard.

## Risks / Trade-offs

- A late response could update the wrong visibility or account. Exercise
  deferred file reads and HTTP responses through real mounted views, checking
  request destination and account as well as rendered outcomes.
- Moving state could silently change reopens, retries or import/delete mutual
  disabling. Characterize those paths before moving the code and retain the
  existing action order, alerts and notices. Catalog-load errors continue to
  use the workspace's existing Retry certifications action after a commit.
- The first extraction leaves the rest of the page intact. Use the follow-ups
  below to give the remaining behavior a clear home as each change lands.

## Follow-ups for Issue #66

1. **Browsing.** Extract source selection and the question list or its loading
   logic where useful. Preserve workspace-wide browsing, case-insensitive
   search, page-one resets, 25-item pagination, details and stale read handling.
2. **Deletion.** Extract confirmation and its request handling around the
   existing native dialog. Verify cancel/focus behavior, Escape while idle and
   busy, retry with the same target after failure, success wording, preview
   invalidation and source/page reset. Keep saved scores and deleted-bank
   indicators in Home, Reports and attempt review covered by existing checks.
3. **Concept workflows.** Give the group list, member review editor and
   moderation actions focused entry points. Keep scoped member tokens,
   explicit activation, subset selection, rename-only preservation of
   unavailable members, dismiss/delete, retry, and the role and view lifetime
   behavior covered in their own slice.

## Migration Plan

Ship as a normal frontend build. Rollback is a revert of the extraction.

## Open Questions

- The concept follow-up can decide whether to review the editor extraction
  and moderation extraction together or as two changes. The first import
  slice can proceed either way.
