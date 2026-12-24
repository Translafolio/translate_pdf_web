import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { makeFile, makeRun } from '@support/factories'
import { renderWithRouter } from '@support/renderWithRouter'
import { DOCUMENT_LABELS } from '@/shared/constants/documentLabels'
import { FOLDER_LABELS } from '@/shared/constants/folderLabels'
import type { Run } from '@/shared/models/api'
import { useDroppedPdf } from '@/shared/stores/useDroppedPdf'
import { useMoveToFolder } from '@/shared/stores/useMoveToFolder'
import DocumentActionsMenu from '@/shared/components/documents/DocumentActionsMenu'

let inView = false

let thumbnail: { data: string | undefined; isFetching: boolean } = { data: undefined, isFetching: false }

vi.mock('@/shared/hooks/useInView', () => ({ useInView: () => inView }))

vi.mock('@/shared/hooks/useThumbnail', () => ({ useThumbnail: () => thumbnail }))

const completed = makeRun({ status: 'completed' })

beforeEach(() => {
  inView = false
  thumbnail = { data: undefined, isFetching: false }
  useMoveToFolder.getState().close()
  useDroppedPdf.setState({ file: null })
})

describe('DocumentActionsMenu', () => {
  const menu = async (run: Run | null) => {
    const handlers = { onDownloadOriginal: vi.fn(), onDownloadTranslation: vi.fn(), onDelete: vi.fn() }
    const file = makeFile()
    const view = await renderWithRouter(<DocumentActionsMenu file={file} run={run} {...handlers} />)
    await userEvent.click(screen.getByRole('button', { name: DOCUMENT_LABELS.actionsFor('book.pdf') }))
    return { ...view, ...handlers, file }
  }
  const choose = (name: string) => userEvent.click(screen.getByRole('menuitem', { name }))

  it('opens the document, the translate page and the text tool', async () => {
    const { router } = await menu(completed)
    await choose(DOCUMENT_LABELS.open)
    await waitFor(() => expect(router.state.location.pathname).toBe('/documents/file-1'))
    await userEvent.click(screen.getByRole('button', { name: DOCUMENT_LABELS.actionsFor('book.pdf') }))
    await choose(DOCUMENT_LABELS.translate)
    await waitFor(() => expect(router.state.location.pathname).toBe('/translate'))
    expect(router.state.location.search).toEqual({ file: 'file-1' })
    await userEvent.click(screen.getByRole('button', { name: DOCUMENT_LABELS.actionsFor('book.pdf') }))
    await choose(DOCUMENT_LABELS.extractText)
    await waitFor(() => expect(router.state.location.pathname).toBe('/tools/ocr'))
  })

  it('asks to move the document, download it, and delete it', async () => {
    const { file, onDownloadOriginal, onDownloadTranslation, onDelete } = await menu(completed)
    await choose(DOCUMENT_LABELS.downloadTranslation)
    expect(onDownloadTranslation).toHaveBeenCalledWith(file, completed)
    await userEvent.click(screen.getByRole('button', { name: DOCUMENT_LABELS.actionsFor('book.pdf') }))
    await choose(DOCUMENT_LABELS.downloadOriginal)
    expect(onDownloadOriginal).toHaveBeenCalledWith(file)
    await userEvent.click(screen.getByRole('button', { name: DOCUMENT_LABELS.actionsFor('book.pdf') }))
    await choose(FOLDER_LABELS.moveAction)
    expect(useMoveToFolder.getState().file).toBe(file)
    await userEvent.click(screen.getByRole('button', { name: DOCUMENT_LABELS.actionsFor('book.pdf') }))
    await choose(DOCUMENT_LABELS.delete)
    expect(onDelete).toHaveBeenCalledWith(file)
  })

  it('cannot download a translation that does not exist', async () => {
    await menu(null)
    expect(screen.getByRole('menuitem', { name: DOCUMENT_LABELS.downloadTranslation })).toHaveAttribute('aria-disabled', 'true')
  })
})
