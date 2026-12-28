import { useState } from 'react'
import type { Preview } from '../../../shared/contracts.ts'
import type { Api } from '../../shared/lib/api.ts'

/** File, preview and approval controls for the current import review. */
export type LibraryImportReview = {
  fileName: string
  preview: Preview | undefined
  reviewed: boolean
  chooseFile: (file: File | undefined) => Promise<void>
  refreshPreview: () => Promise<void>
  confirmImport: () => Promise<void>
  setReviewed: (reviewed: boolean) => void
}

async function readBank(file: File): Promise<unknown> {
  if (file.size > 10 * 1024 * 1024) throw new Error('Choose a JSON file smaller than 10 MB.')
  try {
    return JSON.parse(await file.text())
  } catch {
    throw new Error('This file is not valid JSON. Nothing was imported.')
  }
}

/** Keep the import draft with the library view when the review panel closes. */
export function useLibraryImport(
  api: Api,
  run: (action: () => Promise<void>) => Promise<void>,
  onImported: (result: Preview) => Promise<void>,
): LibraryImportReview & { discardPreview: () => void } {
  const [fileName, setFileName] = useState('')
  const [bank, setBank] = useState<unknown>()
  const [preview, setPreview] = useState<Preview>()
  const [reviewed, setReviewed] = useState(false)

  async function requestPreview(input: unknown): Promise<void> {
    const next = await api<Preview>('/imports/preview', {
      method: 'POST',
      body: JSON.stringify({ bank: input }),
    })
    setPreview(next)
  }

  async function chooseFile(file: File | undefined): Promise<void> {
    if (!file) return
    setFileName(file.name)
    setBank(undefined)
    setPreview(undefined)
    setReviewed(false)
    await run(async () => {
      const input = await readBank(file)
      setBank(input)
      await requestPreview(input)
    })
  }

  async function refreshPreview(): Promise<void> {
    await run(async () => {
      setReviewed(false)
      await requestPreview(bank)
    })
  }

  async function confirmImport(): Promise<void> {
    if (!preview) return
    await run(async () => {
      const result = await api<Preview>('/imports/confirm', {
        method: 'POST',
        body: JSON.stringify({ bank, token: preview.token, reviewed }),
      })
      setPreview(undefined)
      setBank(undefined)
      setFileName('')
      setReviewed(false)
      await onImported(result)
    })
  }

  return {
    fileName,
    preview,
    reviewed,
    chooseFile,
    refreshPreview,
    confirmImport,
    setReviewed,
    discardPreview: () => setPreview(undefined),
  }
}
