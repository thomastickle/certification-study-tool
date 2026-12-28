# Tasks

## 1. Characterize the existing browser workflow

- [x] 1.1 Use the existing `tests/*.browser.ts` approach with disposable
      accounts and synthetic banks. Verify the four role and library combinations
      with content present. Both roles can manage private banks and concept groups,
      only admins can manage shared content, and both roles can browse shared banks.
      Retain `tests/library-page.test.ts` for the static entry points and use
      `library-write-authorization.spec.ts` and `private-libraries-http.spec.ts`
      for server enforcement.
- [x] 1.2 Record browser assertions for opening import through the heading and
      empty state, chooser and disclosure keyboard access, same-file reselection,
      and retaining a draft when the panel closes and reopens. Cover invalid JSON,
      a failed first preview, changed-question and metadata approval, conflicts,
      unchanged banks, failed confirm, failed refresh and refresh/reapprove/success.
      Verify the existing alert, dismissal, busy announcement and success summary.
- [x] 1.3 Follow `tests/workspace-races.browser.ts` for deferred requests. Hold
      file reading, preview or refresh, and confirmation across a visibility switch.
      Cover switching away and back, stale success and failure, and a newer draft
      already open when the old action settles. Check account replacement,
      same-account role replacement and same-account/same-role focus. Assert the
      request namespace and `X-Study-Account`, the discarded view's isolation, and
      the same-workspace catalog refresh after a successful old-view commit.

## 2. Extract the import workflow

- [x] 2.1 Move the review JSX into `LibraryImportPanel` and the draft and
      handlers into `useLibraryImport`, called from `LibraryView`. Keep the bound
      API, keyed view and shared mutation state. Run the browser assertions from
      section 1 through the normal Library entry points.
- [x] 2.2 Wire import success to the existing page message and refresh paths.
      Verify the draft clears, the page returns to one with filters preserved, and
      sources, questions, concepts and the certification catalog reload. Verify a
      catalog refresh failure surfaces workspace retry after the import commits.
      Exercise source and question deletion with a pending or previously reviewed
      import. Verify shared disabling, Cancel focus and idle/busy Escape behavior,
      a failed delete's retry, success messages, and preview invalidation on success.

## 3. Verify integration

- [x] 3.1 Run `npm run check` with the project's supported Node version. On a
      disposable signed-in browser workspace, run the new checks and the relevant
      existing checks in `tests/workspace-races.browser.ts`,
      `tests/concepts.browser.ts`, `tests/importer-contrast.browser.ts` and
      `tests/bank-deletion.browser.ts` using their existing fixtures and the
      browser regression workflow in `docs/quizzes.md`. Check search, pagination,
      question expansion and retained deleted-bank indicators in the rendered app.
