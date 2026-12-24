import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import DeleteExtractionDialog from '@/pages/tools/ocr/components/DeleteExtractionDialog'
import { DELETE_EXTRACTION_COPY } from '@/pages/tools/ocr/constants/ocrCopy'

const { deletion, useDelete } = vi.hoisted(() => {
  const deletion = { mutate: vi.fn(), reset: vi.fn(), isPending: false, isError: false, error: null as unknown }
  return { deletion, useDelete: vi.fn(() => deletion) }
})
vi.mock('@/pages/tools/ocr/hooks/useDeleteExtraction', () => ({ useDeleteExtraction: useDelete }))

beforeEach(() => {
  vi.clearAllMocks()
  Object.assign(deletion, { isPending: false, isError: false, error: null })
})

const open = async () => {
  render(<DeleteExtractionDialog extractionId="ext-1" />)
  await userEvent.click(screen.getByRole('button', { name: DELETE_EXTRACTION_COPY.open }))
  return screen.findByRole('dialog', { name: DELETE_EXTRACTION_COPY.title })
}

describe('DeleteExtractionDialog', () => {
  it('is only a button until it is opened', () => {
    render(<DeleteExtractionDialog extractionId="ext-1" />)
    expect(screen.getByRole('button', { name: DELETE_EXTRACTION_COPY.open })).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(useDelete).toHaveBeenCalledWith('ext-1')
  })

  it('asks first, and says the document stays', async () => {
    await open()
    expect(screen.getByText(DELETE_EXTRACTION_COPY.description)).toBeInTheDocument()
    expect(deletion.mutate).not.toHaveBeenCalled()
  })

  it('deletes once confirmed', async () => {
    await open()
    await userEvent.click(screen.getByRole('button', { name: DELETE_EXTRACTION_COPY.confirm }))
    expect(deletion.mutate).toHaveBeenCalledTimes(1)
  })

  it('keeps the text when told to, and forgets any failure', async () => {
    await open()
    await userEvent.click(screen.getByRole('button', { name: DELETE_EXTRACTION_COPY.cancel }))
    expect(deletion.mutate).not.toHaveBeenCalled()
    expect(deletion.reset).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('closes with Escape, and forgets any failure', async () => {
    await open()
    await userEvent.keyboard('{Escape}')
    expect(deletion.reset).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('does not forget anything when it opens', async () => {
    await open()
    expect(deletion.reset).not.toHaveBeenCalled()
  })

  it('is busy while it deletes', async () => {
    deletion.isPending = true
    await open()
    expect(screen.getByRole('button', { name: DELETE_EXTRACTION_COPY.confirm })).toBeDisabled()
  })

  it('says why it failed', async () => {
    Object.assign(deletion, { isError: true, error: new Error('offline') })
    await open()
    expect(screen.getByText(DELETE_EXTRACTION_COPY.failed)).toBeInTheDocument()
  })

  it('says nothing about a failure when there is none', async () => {
    await open()
    expect(screen.queryByText(DELETE_EXTRACTION_COPY.failed)).not.toBeInTheDocument()
  })
})
