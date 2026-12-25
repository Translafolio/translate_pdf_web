import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ExtractionFailure from '@/pages/tools/ocr/components/ExtractionFailure'
import { EXTRACTION_COPY } from '@/pages/tools/ocr/constants/ocrCopy'
import type { TextExtraction } from '@/shared/models/api'
import { makeExtraction } from '@support/factories'
import { renderPage } from '@support/renderPage'

const { again, useCreate } = vi.hoisted(() => {
  const again = { mutate: vi.fn(), isPending: false, isError: false, error: null as unknown }
  return { again, useCreate: vi.fn(() => again) }
})
vi.mock('@/pages/tools/ocr/hooks/useCreateExtraction', () => ({ useCreateExtraction: useCreate }))

beforeEach(() => {
  vi.clearAllMocks()
  Object.assign(again, { isPending: false, isError: false, error: null })
})

const show = (extraction: TextExtraction) => renderPage(<ExtractionFailure extraction={extraction} />, { path: '/tools/ocr/ext-1' })
const failed = (changes: Partial<TextExtraction> = {}) => makeExtraction({ status: 'failed', error: 'ocr_failed', completed_pages: 3, total_pages: 8, file_id: 'file-1', ...changes })

describe('ExtractionFailure', () => {
  it.each(['queued', 'running', 'completed'] as const)('shows nothing for an extraction that is %s', async (status) => {
    const { container } = await show(makeExtraction({ status }))
    expect(container.querySelector('[role="alert"], [role="status"]')).toBeNull()
    expect(screen.queryByRole('button', { name: EXTRACTION_COPY.startAgain })).not.toBeInTheDocument()
  })

  it('explains a failure, and how far it got', async () => {
    await show(failed())
    expect(screen.getByText(/Reading the pages failed/)).toBeInTheDocument()
    expect(screen.getByText(EXTRACTION_COPY.stoppedAt(3, 8))).toBeInTheDocument()
  })

  it('does not say how far it got when nothing was read, or the total is unknown', async () => {
    const { unmount } = await show(failed({ completed_pages: 0 }))
    expect(screen.queryByText(/^Stopped after/)).not.toBeInTheDocument()
    unmount()
    await show(failed({ total_pages: null }))
    expect(screen.queryByText(/^Stopped after/)).not.toBeInTheDocument()
  })

  it('says a failure with no known reason, in general terms', async () => {
    await show(failed({ error: null }))
    expect(screen.getByRole('button', { name: EXTRACTION_COPY.startAgain })).toBeInTheDocument()
    expect(screen.queryByText(EXTRACTION_COPY.canceled)).not.toBeInTheDocument()
  })

  it('says it was canceled', async () => {
    await show(makeExtraction({ status: 'canceled' }))
    expect(screen.getByText(EXTRACTION_COPY.canceled)).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: EXTRACTION_COPY.openModels })).not.toBeInTheDocument()
  })

  it('starts again with the same document and options', async () => {
    const extraction = failed()
    await show(extraction)
    await userEvent.click(screen.getByRole('button', { name: EXTRACTION_COPY.startAgain }))
    expect(again.mutate).toHaveBeenCalledWith({ fileId: 'file-1', options: extraction.options })
  })

  it('is busy while it starts again', async () => {
    again.isPending = true
    await show(failed())
    expect(screen.getByRole('button', { name: EXTRACTION_COPY.startAgain })).toBeDisabled()
  })

  it('offers other settings for the document', async () => {
    await show(failed())
    expect(screen.getByRole('link', { name: EXTRACTION_COPY.otherSettings })).toHaveAttribute('href', '/tools/ocr?file=file-1')
  })

  it('links to the model settings when the fix is there', async () => {
    await show(failed({ error: 'credential_unavailable' }))
    expect(screen.getByRole('link', { name: EXTRACTION_COPY.openModels })).toHaveAttribute('href', '/models')
  })

  it('does not link to the model settings when they would not help', async () => {
    await show(failed())
    expect(screen.queryByRole('link', { name: EXTRACTION_COPY.openModels })).not.toBeInTheDocument()
  })

  it('says starting again failed', async () => {
    Object.assign(again, { isError: true, error: new Error('offline') })
    await show(failed())
    expect(screen.getByText(EXTRACTION_COPY.startAgainFailed)).toBeInTheDocument()
  })

  it('says nothing about starting again until it failed', async () => {
    await show(failed())
    expect(screen.queryByText(EXTRACTION_COPY.startAgainFailed)).not.toBeInTheDocument()
  })
})
