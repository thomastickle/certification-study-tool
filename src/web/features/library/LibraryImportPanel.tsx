import type { JsonObject } from '../../../shared/contracts.ts'
import type { LibraryImportReview } from './use-library-import.ts'

/** Present the active review and keep its controls native and keyboard-accessible. */
export function LibraryImportPanel({
  privateLibrary,
  busy,
  review,
}: {
  privateLibrary: boolean
  busy: boolean
  review: LibraryImportReview
}) {
  const { fileName, preview, reviewed, chooseFile, refreshPreview, confirmImport, setReviewed } =
    review
  const needsReview = Boolean(preview?.changed.length || preview?.metadataChange)
  const hasChanges = Boolean(
    preview && (preview.added || preview.changed.length || preview.metadataChange),
  )

  return (
    <section className="import-panel" aria-label="Import question bank">
      <div className="section-heading">
        <div>
          <p className="eyebrow">
            {privateLibrary ? 'ADD TO MY PRIVATE LIBRARY' : 'ADD TO THE SHARED LIBRARY'}
          </p>
          <h2>Import a question bank</h2>
        </div>
        <span className="step-label">Preview before saving</span>
      </div>
      <p>
        Choose a version 2 JSON bank.{' '}
        {privateLibrary
          ? 'Imported questions stay in your private library.'
          : 'Imported questions are shared with this application’s users.'}
      </p>
      <div className="file-row">
        <label className={`file-button ${busy ? 'disabled' : ''}`}>
          Choose JSON file
          <input
            type="file"
            accept=".json,application/json"
            disabled={busy}
            onChange={(event) => {
              void chooseFile(event.target.files?.[0])
              event.target.value = ''
            }}
          />
        </label>
        <span>{fileName || 'No file selected'}</span>
        {busy && <span role="status">Working…</span>}
      </div>
      {preview && (
        <div className="preview">
          <h3>
            {preview.sourceName}{' '}
            <span className="tag">
              {preview.sourceKind === 'official' ? 'Official source' : 'Third-party source'}
            </span>
          </h3>
          <p className="muted">
            {preview.certification} · {preview.total} questions in this file
          </p>
          <div className="preview-counts">
            <div>
              <strong>{preview.added}</strong>
              <span>New</span>
            </div>
            <div>
              <strong>{preview.unchanged}</strong>
              <span>Unchanged · skipped</span>
            </div>
            <div>
              <strong>{preview.changed.length}</strong>
              <span>Changed · review needed</span>
            </div>
          </div>
          {preview.duplicateCount > 0 && (
            <p className="warning">
              {preview.duplicateCount} questions match another occurrence. Each source is kept
              separately.
            </p>
          )}
          {preview.unclassified.length > 0 && (
            <details>
              <summary>{preview.unclassified.length} questions need a study area/topic</summary>
              <p>{preview.unclassified.join(', ')}</p>
            </details>
          )}
          {preview.conflicts.length > 0 && (
            <p className="warning" role="alert">
              Conflicting answer keys for references {preview.conflicts.join(', ')}. Correct the
              file and preview it again before importing.
            </p>
          )}
          {preview.metadataChange && (
            <details>
              <summary>Review changed source metadata</summary>
              <Comparison
                before={preview.metadataChange.before}
                after={preview.metadataChange.after}
              />
            </details>
          )}
          {preview.changed.map((change) => (
            <details key={change.reference}>
              <summary>Review changed question {change.reference}</summary>
              <Comparison before={change.before} after={change.after} />
            </details>
          ))}
          {needsReview && (
            <label className="check-label">
              <input
                type="checkbox"
                checked={reviewed}
                onChange={(event) => setReviewed(event.target.checked)}
              />{' '}
              I reviewed and approve all changed questions and source metadata.
            </label>
          )}
          <div className="preview-actions">
            <button
              className="primary"
              disabled={
                busy || !hasChanges || (needsReview && !reviewed) || preview.conflicts.length > 0
              }
              onClick={() => {
                void confirmImport()
              }}
            >
              {hasChanges ? 'Confirm import' : 'Nothing new to import'}
            </button>
            <button
              disabled={busy}
              onClick={() => {
                void refreshPreview()
              }}
            >
              Refresh preview
            </button>
          </div>
        </div>
      )}
    </section>
  )
}

function Comparison({ before, after }: { before: JsonObject; after: JsonObject }) {
  return (
    <div className="comparison">
      <div>
        <h4>Stored version</h4>
        <pre>{JSON.stringify(before, null, 2)}</pre>
      </div>
      <div>
        <h4>Incoming version</h4>
        <pre>{JSON.stringify(after, null, 2)}</pre>
      </div>
    </div>
  )
}
