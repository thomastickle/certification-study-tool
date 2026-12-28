import type { LibraryVisibility, Preview } from '../src/shared/contracts.ts'
import { bank } from './fixtures.ts'

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

async function until(check: () => boolean, message: string): Promise<void> {
  const deadline = Date.now() + 5000
  while (!check()) {
    assert(Date.now() < deadline, message)
    await new Promise((resolve) => setTimeout(resolve, 10))
  }
}

function button(label: string, root: ParentNode = document): HTMLButtonElement | undefined {
  return [...root.querySelectorAll('button')].find((item) => item.textContent?.trim() === label)
}

function click(label: string, root: ParentNode = document): void {
  const element = button(label, root)
  assert(element && !element.disabled, `Missing enabled button: ${label}`)
  element.click()
}

function workspace(): HTMLElement {
  const element = document.querySelector<HTMLElement>('[data-study-account]')
  assert(element, 'A disposable signed-in workspace is required')
  return element
}

async function openLibrary(): Promise<void> {
  click('Library')
  await until(() => !!document.querySelector('.library-page'), 'Library did not open')
}

async function switchLibrary(visibility: LibraryVisibility): Promise<void> {
  click(visibility === 'private' ? 'My private library' : 'Shared library')
  await until(
    () => !!document.querySelector(`[data-library-visibility="${visibility}"]`),
    `${visibility} library did not open`,
  )
}

function fileInput(): HTMLInputElement {
  const input = document.querySelector<HTMLInputElement>('.import-panel input[type="file"]')
  assert(input, 'The import chooser is missing')
  return input
}

function choose(file: File): void {
  const input = fileInput()
  assert(!input.disabled, 'The chooser is disabled')
  const files = new DataTransfer()
  files.items.add(file)
  input.files = files.files
  input.dispatchEvent(new Event('change', { bubbles: true }))
  assert(input.value === '', 'The chooser must allow selecting the same file again')
}

function jsonFile(key: string): File {
  const input = bank(key)
  input.questions[0]!.question = `Synthetic question from ${key}?`
  return new File([JSON.stringify(input)], `${key}.json`, { type: 'application/json' })
}

function preview(name: string, changes: Partial<Preview> = {}): Preview {
  return {
    token: name,
    sourceName: name,
    sourceKind: 'third_party',
    certification: 'DEMO-1',
    total: 1,
    added: 1,
    unchanged: 0,
    changed: [],
    metadataChange: null,
    duplicateCount: 0,
    conflicts: [],
    unclassified: [],
    ...changes,
  }
}

function previewShows(name: string): boolean {
  return document.querySelector('.import-panel .preview h3')?.textContent?.startsWith(name) ?? false
}

function alertShows(message: string): boolean {
  return [...document.querySelectorAll('[role="alert"]')].some((alert) =>
    alert.textContent?.includes(message),
  )
}

function approval(): HTMLInputElement {
  const checkbox = document.querySelector<HTMLInputElement>('.preview input[type="checkbox"]')
  assert(checkbox, 'Changed material requires explicit approval')
  return checkbox
}

function requestPath(input: RequestInfo | URL): string {
  return new URL(String(input), location.origin).pathname
}

/** Check the mounted UI with banks and groups seeded in both libraries for the signed-in role. */
export async function libraryPermissionCheck(role: 'admin' | 'student'): Promise<void> {
  assert(workspace().dataset.studyRole === role, `Sign in as a synthetic ${role}`)
  await openLibrary()
  for (const visibility of ['private', 'shared'] as const) {
    await switchLibrary(visibility)
    await until(
      () =>
        !!document.querySelector('.source-option small, .question-card') &&
        !!document.querySelector('.concept-group'),
      `Load a bank and concept group into the ${visibility} library fixture`,
    )
    const source = document.querySelector('.source-option small')?.closest('button')
    assert(source, 'Select a populated source from the fixture')
    source.click()
    await until(() => !!document.querySelector('.question-card'), 'Selected source did not load')
    const canManage = visibility === 'private' || role === 'admin'
    for (const label of [
      '+ Import a bank',
      'Delete source',
      'Delete question',
      'Create concept group',
      'Edit group',
      'Delete group',
    ]) {
      assert(!!button(label) === canManage, `${role} ${visibility}: unexpected ${label} visibility`)
    }
    const question = document.querySelector<HTMLElement>('.question-card summary')
    assert(question, `${role} must be able to read ${visibility} questions`)
    question.click()
    assert(question.closest('details')?.open, 'Question details did not expand')
  }
}

/** Exercise the actual Library controls with scripted preview and confirm outcomes. */
export async function importRecoveryCheck(): Promise<void> {
  const originalFetch = window.fetch
  const file = jsonFile('repeated')
  const question = bank().questions[0]!
  const changed = [
    { reference: '1', before: question, after: { ...question, question: 'Edited?' } },
  ]
  const metadataChange = { before: { name: 'Original' }, after: { name: 'Edited' } }
  const review = { added: 0, changed, metadataChange, duplicateCount: 1, unclassified: ['1'] }
  const previews = [
    Response.json({ error: 'Synthetic preview failure' }, { status: 422 }),
    Response.json(preview('Conflicted', { conflicts: ['1'] })),
    Response.json(preview('Unchanged', { added: 0, unchanged: 1 })),
    Response.json(preview('Original review', review)),
    Response.json({ error: 'Synthetic refresh failure' }, { status: 503 }),
    Response.json(preview('Fresh review', review)),
  ]
  const confirmations: unknown[] = []

  window.fetch = async (input, options) => {
    switch (requestPath(input)) {
      case '/api/private/sources':
        return Response.json([])
      case '/api/private/questions':
        return Response.json({ items: [], total: 0, page: 1, pageSize: 25 })
      case '/api/private/imports/preview': {
        await until(() => fileInput().disabled, 'Preview did not set the busy state')
        assert(
          document.querySelector('.file-row [role="status"]')?.textContent === 'Working…',
          'Missing busy announcement',
        )
        const response = previews.shift()
        assert(response, 'Unexpected request for a preview')
        return response
      }
      case '/api/private/imports/confirm':
        confirmations.push(JSON.parse(String(options?.body)))
        return confirmations.length === 1
          ? Response.json({ error: 'Synthetic expired ticket' }, { status: 409 })
          : Response.json(preview('Completed', { ...review, added: 2, unchanged: 3 }))
      default:
        return originalFetch(input, options)
    }
  }

  try {
    await openLibrary()
    await switchLibrary('private')
    await until(
      () => !!button('Import your first bank'),
      'The empty state import shortcut did not appear',
    )
    click('Import your first bank')
    await until(
      () => !!document.querySelector('.import-panel'),
      'The first-import panel did not open',
    )
    assert(
      button('Close import')?.getAttribute('aria-expanded') === 'true',
      'The toggle did not announce the open panel',
    )
    const input = fileInput()
    assert(
      input.labels?.[0]?.textContent?.trim() === 'Choose JSON file',
      'The native chooser lost its label',
    )
    input.focus()
    assert(document.activeElement === input, 'The native chooser cannot receive focus')
    choose(new File(['{'], 'invalid.json', { type: 'application/json' }))
    await until(
      () => alertShows('This file is not valid JSON.'),
      'Invalid JSON did not show its error',
    )
    click('Dismiss')
    await until(
      () => !alertShows('This file is not valid JSON.'),
      'Dismiss did not clear the error',
    )
    choose(file)
    await until(() => alertShows('Synthetic preview failure'), 'First preview failure was hidden')
    assert(!document.querySelector('.preview'), 'A failed first preview rendered a review')
    choose(file)
    await until(() => previewShows('Conflicted'), 'The conflict preview did not load')
    assert(button('Confirm import')?.disabled, 'Conflicting keys can be confirmed')
    choose(file)
    await until(() => previewShows('Unchanged'), 'The unchanged preview did not load')
    assert(button('Nothing new to import')?.disabled, 'An unchanged file can be confirmed')
    choose(file)
    await until(() => previewShows('Original review'), 'The changed preview did not load')
    assert(button('Confirm import')?.disabled, 'Changed material can be confirmed without approval')
    for (const label of ['Review changed source metadata', 'Review changed question 1']) {
      const summary = [...document.querySelectorAll<HTMLElement>('.preview summary')].find(
        (item) => item.textContent?.trim() === label,
      )
      assert(summary, `Missing disclosure: ${label}`)
      summary.focus()
      assert(document.activeElement === summary, `${label} cannot receive focus`)
      summary.click()
      assert(summary.closest('details')?.open, `${label} did not expand`)
    }
    approval().click()
    click('Close import')
    await until(() => !document.querySelector('.import-panel'), 'The import panel did not close')
    assert(
      button('+ Import a bank')?.getAttribute('aria-expanded') === 'false',
      'The toggle did not announce the closed panel',
    )
    click('+ Import a bank')
    await until(() => previewShows('Original review'), 'Reopening discarded the preview')
    assert(approval().checked, 'Reopening discarded approval')
    click('Confirm import')
    await until(() => alertShows('Synthetic expired ticket'), 'Confirm failure was hidden')
    assert(
      previewShows('Original review') && approval().checked,
      'Confirm failure discarded the review',
    )
    click('Refresh preview')
    await until(() => alertShows('Synthetic refresh failure'), 'Refresh failure was hidden')
    assert(
      previewShows('Original review') && !approval().checked,
      'Failed refresh must retain the preview and clear approval',
    )
    click('Refresh preview')
    await until(() => previewShows('Fresh review'), 'Retry did not replace the preview')
    assert(
      !approval().checked && button('Confirm import')?.disabled,
      'Fresh review reused the old approval',
    )
    approval().click()
    click('Confirm import')
    await until(
      () =>
        document.querySelector('.library-page .success[role="status"]')?.textContent ===
        'Imported 2 new and updated 1 questions. Skipped 3 unchanged.',
      'Confirmation did not show its success summary',
    )
    const submittedBank = JSON.parse(await file.text())
    assert(
      JSON.stringify(confirmations) ===
        JSON.stringify([
          { bank: submittedBank, token: 'Original review', reviewed: true },
          { bank: submittedBank, token: 'Fresh review', reviewed: true },
        ]),
      'Confirmation did not submit the reviewed bank and matching ticket',
    )
    assert(
      !document.querySelector('.preview') &&
        document.querySelector('.file-row')?.textContent?.includes('No file selected'),
      'Successful import did not reset the draft',
    )
  } finally {
    window.fetch = originalFetch
  }
}

function hold<T>() {
  let release!: (value: T) => void
  const result = new Promise<T>((resolve) => {
    release = resolve
  })
  return { result, release }
}

async function renderTurn(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 50))
}

async function startImport(): Promise<void> {
  click('+ Import a bank')
  await until(() => !!document.querySelector('.import-panel'), 'The heading did not open import')
}

/** Hold each import stage while replacing the originating library view. */
export async function importVisibilityRaceCheck(
  stage: 'file' | 'preview' | 'refresh' | 'confirm',
): Promise<void> {
  const originalFetch = window.fetch
  const request = hold<Response>()
  const fileRead = hold<string>()
  const account = workspace().dataset.studyAccount
  const file = jsonFile('original')
  let reading = false
  let holding = false
  let aNewDraftStarted = false
  let catalogReads = 0
  const calls: string[] = []
  const endpoint = stage === 'confirm' ? 'confirm' : 'preview'

  if (stage === 'file') {
    Object.defineProperty(file, 'text', {
      value: () => {
        reading = true
        return fileRead.result
      },
    })
  }

  window.fetch = (input, options) => {
    const path = requestPath(input)
    if (path === '/api/sources') catalogReads++
    if (!path.includes('/imports/')) return originalFetch(input, options)
    assert(
      new Headers(options?.headers).get('X-Study-Account') === account,
      'Import used another account',
    )
    calls.push(path)
    const priorPreview = (stage === 'confirm' || stage === 'refresh') && calls.length === 1
    if (priorPreview) return Promise.resolve(Response.json(preview('Original draft')))
    if (path === `/api/private/imports/${endpoint}` && !(aNewDraftStarted && stage !== 'file')) {
      holding = true
      return request.result
    }
    assert(
      path === '/api/shared/imports/preview' ||
        (aNewDraftStarted && stage !== 'file' && path === '/api/private/imports/preview'),
      `Unexpected request: ${path}`,
    )
    return Promise.resolve(Response.json(preview('New draft')))
  }

  try {
    await openLibrary()
    await switchLibrary('private')
    await startImport()
    choose(file)
    if (stage === 'file') {
      await until(() => reading, 'The file read never started')
    } else if (stage === 'confirm' || stage === 'refresh') {
      await until(() => previewShows('Original draft'), 'The original preview did not load')
      click(stage === 'confirm' ? 'Confirm import' : 'Refresh preview')
    }
    if (stage !== 'file') await until(() => holding, `The ${stage} request did not start`)

    await switchLibrary('shared')
    assert(
      !document.querySelector('.import-panel, dialog[open]'),
      'Switching libraries retained the UI from the previous view',
    )
    if (stage === 'preview' || stage === 'refresh') await switchLibrary('private')
    aNewDraftStarted = true
    await startImport()
    choose(jsonFile('new'))
    await until(
      () => previewShows('New draft'),
      'The new view could not preview during the old operation',
    )
    const previousCatalogReads = catalogReads

    if (stage === 'file') {
      fileRead.release(JSON.stringify(bank('original')))
      await until(() => holding, 'The deferred file did not use its original API')
    }
    request.release(
      stage === 'refresh'
        ? Response.json({ error: 'Obsolete preview error' }, { status: 409 })
        : Response.json(preview('Obsolete result')),
    )
    if (stage === 'confirm') {
      await until(
        () => catalogReads === previousCatalogReads + 1,
        'The completed old-view import did not refresh the active workspace catalog',
      )
    }
    await renderTurn()
    assert(
      previewShows('New draft') && !fileInput().disabled,
      'The old operation affected the new draft or busy state',
    )
    assert(
      !alertShows('Obsolete preview error') && !document.querySelector('.library-page .success'),
      'The active view announced an obsolete result',
    )
    assert(
      calls.includes(`/api/private/imports/${endpoint}`),
      'The old request did not retain its original namespace',
    )
  } finally {
    fileRead.release('{}')
    request.release(Response.json(preview('Released request')))
    window.fetch = originalFetch
  }
}

/** Exercise same-session focus and pending confirmation across actual SessionGate remounts. */
export async function importWorkspaceRaceCheck(change: 'account' | 'role'): Promise<void> {
  const originalFetch = window.fetch
  const account = workspace().dataset.studyAccount
  const role = workspace().dataset.studyRole
  assert(role === 'admin' && account, 'Use the synthetic admin workspace for this check')
  const replacement = change === 'account' ? 'synthetic-library-replacement' : account
  const replacementRole = change === 'account' ? role : 'student'
  const pending = hold<Response>()
  let holding = false
  let replaced = false
  let focusChecks = 0
  let replacementCatalogReads = 0

  window.fetch = (input, options) => {
    const path = requestPath(input)
    const requestAccount = new Headers(options?.headers).get('X-Study-Account')
    if (path === '/api/session') {
      focusChecks++
      return Promise.resolve(
        Response.json({
          user: {
            id: replaced ? replacement : account,
            name: 'Synthetic workspace',
            role: replaced ? replacementRole : role,
          },
        }),
      )
    }
    if (path === '/api/private/imports/confirm') {
      assert(!replaced && requestAccount === account, 'Confirm was sent from the wrong workspace')
      holding = true
      return pending.result
    }
    if (replaced) assert(requestAccount === replacement, `Obsolete account dispatched ${path}`)
    if (path === '/api/private/imports/preview') {
      assert(
        requestAccount === (replaced ? replacement : account),
        'Preview used another workspace',
      )
      return Promise.resolve(Response.json(preview(replaced ? 'Replacement draft' : 'Old draft')))
    }
    if (!replaced) return originalFetch(input, options)
    if (path === '/api/sources') replacementCatalogReads++
    if (path === '/api/home')
      return Promise.resolve(Response.json({ generatedAt: Date.now(), providers: [] }))
    if (path === '/api/private/questions')
      return Promise.resolve(Response.json({ items: [], total: 0, page: 1, pageSize: 25 }))
    if (path === '/api/private/concepts')
      return Promise.resolve(Response.json({ groups: [], library: [], suggestions: [] }))
    return Promise.resolve(Response.json([]))
  }

  try {
    await openLibrary()
    await startImport()
    choose(jsonFile('old-workspace'))
    await until(() => previewShows('Old draft'), 'Original workspace preview did not load')
    click('Confirm import')
    await until(() => holding, 'Original workspace did not start its confirm request')
    window.dispatchEvent(new Event('focus'))
    await until(() => focusChecks === 1, 'The same-session focus check did not run')
    await renderTurn()
    assert(
      previewShows('Old draft') && fileInput().disabled,
      'Same-session focus discarded the pending import',
    )

    replaced = true
    window.dispatchEvent(new Event('focus'))
    await until(
      () =>
        workspace().dataset.studyAccount === replacement &&
        workspace().dataset.studyRole === replacementRole &&
        !!document.querySelector('.home-page'),
      'The new workspace did not mount',
    )
    await openLibrary()
    await startImport()
    choose(jsonFile('replacement'))
    await until(
      () => previewShows('Replacement draft'),
      'The replacement workspace could not preview',
    )
    const catalogReadsBeforeCompletion = replacementCatalogReads
    assert(
      catalogReadsBeforeCompletion > 0,
      'The replacement workspace did not request its catalog',
    )
    pending.release(
      change === 'account'
        ? Response.json(
            { code: 'workspace_changed', error: 'Obsolete confirm error' },
            { status: 409 },
          )
        : Response.json(preview('Obsolete confirmation')),
    )
    await renderTurn()
    assert(
      previewShows('Replacement draft') &&
        !fileInput().disabled &&
        replacementCatalogReads === catalogReadsBeforeCompletion,
      'The old confirm affected the replacement workspace',
    )
    assert(
      !alertShows('Obsolete confirm error') && !document.querySelector('.library-page .success'),
      'The replacement workspace announced the obsolete confirm',
    )
  } finally {
    pending.release(Response.json(preview('Released confirmation')))
    window.fetch = originalFetch
  }
}

function searchQuestions(value: string): void {
  const input = document.querySelector<HTMLInputElement>('input[aria-label="Search questions"]')
  assert(input, 'The question search is missing')
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set
  setter?.call(input, value)
  input.dispatchEvent(new Event('input', { bubbles: true }))
}

function libraryNotice(text: string): boolean {
  return document.querySelector('.library-page .success[role="status"]')?.textContent === text
}

/** Use real imports and deletes in a disposable private library with more than 25 questions. */
export async function importMutationIntegrationCheck(): Promise<void> {
  const originalFetch = window.fetch
  const key = `browser-import-${crypto.randomUUID()}`
  const confirm = hold<void>()
  const deletion = hold<void>()
  const reads: string[] = []
  let confirming = false
  let deleting = false
  let failCatalog = true
  let failDeletion = true

  window.fetch = async (input, options) => {
    const path = requestPath(input)
    if (path === '/api/private/imports/confirm') {
      confirming = true
      await confirm.result
    }
    if (path === '/api/sources' && confirming && failCatalog) {
      failCatalog = false
      return Response.json({ error: 'Synthetic catalog failure' }, { status: 503 })
    }
    if (
      path.startsWith('/api/private/questions/') &&
      options?.method === 'DELETE' &&
      failDeletion
    ) {
      failDeletion = false
      deleting = true
      await deletion.result
      return Response.json({ error: 'Synthetic delete failure' }, { status: 503 })
    }
    if (!options?.method || options.method === 'GET') reads.push(String(input))
    return originalFetch(input, options)
  }

  try {
    await openLibrary()
    await until(
      () => !!document.querySelector('.source-option small'),
      'The private fixture did not load',
    )
    const fixtureSource = [...document.querySelectorAll<HTMLButtonElement>('.source-option')].find(
      (source) => source.textContent?.includes('personal-synthetic'),
    )
    assert(
      fixtureSource,
      'Seed a private bank named personal-synthetic with synthetic domain questions',
    )
    fixtureSource.click()
    await until(
      () => !!button('Delete source') && !button('Delete source')?.disabled,
      'The fixture source was not selected',
    )
    const selectedSource = document.querySelector('.source-option.selected')?.textContent
    searchQuestions('Synthetic domain')
    await until(
      () => !!button('Next') && !button('Next')?.disabled,
      'The synthetic bank needs more than one matching page',
    )
    click('Next')
    await until(
      () => document.querySelector('.pagination')?.textContent?.includes('Page 2 of') === true,
      'Pagination did not reach page two',
    )
    await until(
      () => !!document.querySelector('.question-card summary'),
      'A matching question did not render',
    )
    const question = document.querySelector<HTMLElement>('.question-card summary')!
    question.click()
    assert(question.closest('details')?.open, 'Question disclosure did not expand')

    await startImport()
    choose(jsonFile(key))
    await until(() => previewShows(key), 'Could not preview the synthetic bank')
    click('Confirm import')
    await until(() => confirming && fileInput().disabled, 'Confirm did not enter the busy state')
    assert(
      button('Delete source')?.disabled && button('Delete question')?.disabled,
      'Deletion was enabled during import',
    )
    const afterBusy = reads.length
    confirm.release()
    await until(
      () =>
        libraryNotice('Imported 1 new and updated 0 questions. Skipped 0 unchanged.') &&
        alertShows('Synthetic catalog failure'),
      'Import completion or catalog error did not appear',
    )
    assert(
      !document.querySelector('.preview') && !fileInput().value,
      'The import draft survived confirmation',
    )
    await until(
      () => reads.slice(afterBusy).some((path) => path.startsWith('/api/private/concepts')),
      'Confirmation did not reload concepts',
    )
    assert(
      reads.slice(afterBusy).includes('/api/private/sources'),
      'Confirmation did not reload sources',
    )
    assert(
      reads
        .slice(afterBusy)
        .some((path) =>
          path.startsWith('/api/private/questions?search=Synthetic+domain&page=1&sourceId='),
        ),
      'Confirmation did not reload page one with the existing filters',
    )
    assert(
      document.querySelector('.source-option.selected')?.textContent === selectedSource,
      'Import changed the selected source',
    )
    click('Retry certifications')
    await until(
      () => !alertShows('Synthetic catalog failure'),
      'The catalog could not retry independently of the import',
    )

    searchQuestions('')
    const importedSource = [...document.querySelectorAll<HTMLButtonElement>('.source-option')].find(
      (source) => source.textContent?.includes(key),
    )
    assert(importedSource, 'The confirmed source was not listed')
    importedSource.click()
    await until(
      () => !!document.querySelector('.question-card')?.textContent?.includes(key),
      'The imported question did not appear',
    )
    choose(jsonFile(`${key}-draft`))
    await until(() => previewShows(`${key}-draft`), 'The second draft did not appear')

    click('Delete question')
    await until(() => !!document.querySelector('dialog[open]'), 'The question dialog did not open')
    const dialog = document.querySelector<HTMLDialogElement>('dialog[open]')!
    assert(
      document.activeElement === button('Cancel', dialog),
      'Cancel did not receive initial focus',
    )
    dialog.dispatchEvent(new Event('cancel', { cancelable: true }))
    await until(() => !dialog.open, 'The dialog ignored idle cancellation')
    assert(previewShows(`${key}-draft`), 'Cancel discarded the import draft')

    click('Delete question')
    await until(() => dialog.open, 'The question dialog did not reopen')
    click('Delete question', dialog)
    await until(
      () => deleting && fileInput().disabled,
      'Deletion did not disable the import chooser',
    )
    assert(
      button('Confirm import')?.disabled && button('Refresh preview')?.disabled,
      'Import was enabled during deletion',
    )
    const busyCancel = new Event('cancel', { cancelable: true })
    dialog.dispatchEvent(busyCancel)
    assert(busyCancel.defaultPrevented && dialog.open, 'Busy cancellation closed the dialog')
    deletion.release()
    await until(
      () => alertShows('Synthetic delete failure') && !button('Delete question', dialog)?.disabled,
      'The failed delete could not be retried',
    )
    assert(
      dialog.open && previewShows(`${key}-draft`),
      'The failed delete discarded a pending action',
    )
    click('Delete question', dialog)
    await until(
      () => libraryNotice('Question deleted.') && !dialog.open && !fileInput().disabled,
      'Retry did not delete the question',
    )
    assert(!document.querySelector('.preview'), 'Question deletion retained a stale preview')

    choose(jsonFile(`${key}-next-draft`))
    await until(() => previewShows(`${key}-next-draft`), 'A new review did not load after deletion')
    click('Delete source')
    await until(() => dialog.open, 'The source dialog did not open')
    assert(
      dialog.textContent?.includes('Contains obsolete / deleted questions'),
      'The source warning no longer explains retained attempt history',
    )
    click('Delete source', dialog)
    await until(
      () =>
        libraryNotice('Source and its questions deleted.') &&
        !dialog.open &&
        !importedSource.isConnected,
      'The source deletion did not refresh the listing',
    )
    assert(
      !document.querySelector('.preview') &&
        document.querySelector('.source-option.selected')?.textContent?.includes('All questions'),
      'Source deletion retained its preview or selected source',
    )
  } finally {
    confirm.release()
    deletion.release()
    window.fetch = originalFetch
  }
}
