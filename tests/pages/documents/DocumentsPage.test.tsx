import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { makeFile } from '@support/factories'
import { Failure, mockGet } from '@support/mockApi'
import type { ApiInit } from '@support/queryWrapper'
import { renderPage } from '@support/renderPage'
import { validateDocumentsSearch } from '@/app/searchParams'
import { DOCUMENTS_COPY } from '@/pages/documents/constants/documentsCopy'
import DocumentsPage from '@/pages/documents/DocumentsPage'
import type { Folder } from '@/shared/models/api'
import { DOCUMENT_LABELS } from '@/shared/constants/documentLabels'
import { UNSORTED_FOLDER } from '@/shared/models/folders'
import { useDroppedPdf } from '@/shared/stores/useDroppedPdf'

vi.mock('@/shared/components/documents/PdfThumbnail', () => ({ default: () => null }))

const folders = [{ id: 'f1', name: 'Alpha', file_count: 1 }] as Folder[]
const page = (names: string[], next: string | null = null) => ({
  items: names.map((name, index) =>
    makeFile({ id: `file-${name}`, name: `${name}.pdf`, created_at: `2026-06-0${index + 1}T10:00:00Z` }),
  ),
  next_cursor: next,
})
const open = (routes: Parameters<typeof mockGet>[0], url = '/documents') => {
  const get = mockGet(routes)
  return renderPage(<DocumentsPage />, { path: '/documents', url, validateSearch: validateDocumentsSearch }).then(
    (result) => ({ ...result, get }),
  )
}

beforeEach(() => useDroppedPdf.getState().setFile(null))

describe('DocumentsPage', () => {
  it('lists the documents with a count', async () => {
    await open({ '/files': page(['alpha', 'beta']) })
    expect(await screen.findByText('alpha.pdf')).toBeInTheDocument()
    expect(screen.getByText('2 documents')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: DOCUMENTS_COPY.title })).toBeInTheDocument()
  })

  it('counts one document in the singular', async () => {
    await open({ '/files': page(['alpha']) })
    expect(await screen.findByText('1 document')).toBeInTheDocument()
  })

  it('invites a first PDF when the library is empty, and opens translate with a dropped one', async () => {
    const { router } = await open({ '/files': page([]) })
    expect(await screen.findByText(DOCUMENTS_COPY.emptyTitle)).toBeInTheDocument()
    const file = new File(['x'], 'dropped.pdf', { type: 'application/pdf' })
    await userEvent.upload(document.querySelector('input[type="file"]') as HTMLInputElement, file)
    await waitFor(() => expect(router.state.location.pathname).toBe('/translate'))
    expect(useDroppedPdf.getState().file).toBe(file)
  })

  it('starts one translation with every selected document', async () => {
    const { router } = await open({ '/files': page(['alpha', 'beta']) })
    await screen.findByText('alpha.pdf')
    await userEvent.click(screen.getByRole('checkbox', { name: DOCUMENT_LABELS.selectFile('alpha.pdf') }))
    await userEvent.click(screen.getByRole('checkbox', { name: DOCUMENT_LABELS.selectFile('beta.pdf') }))
    await userEvent.click(screen.getByRole('button', { name: DOCUMENT_LABELS.translateSelected }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/translate'))
    expect(useDroppedPdf.getState().stored.map((file) => file.name)).toEqual(['alpha.pdf', 'beta.pdf'])
  })

  it('opens the translate page with every PDF dropped into an empty library', async () => {
    const { router } = await open({ '/files': page([]) })
    await screen.findByText(DOCUMENTS_COPY.emptyTitle)
    const files = [
      new File(['x'], 'first.pdf', { type: 'application/pdf' }),
      new File(['y'], 'second.pdf', { type: 'application/pdf' }),
    ]
    await userEvent.upload(document.querySelector('input[type="file"]') as HTMLInputElement, files)
    await waitFor(() => expect(router.state.location.pathname).toBe('/translate'))
    expect(useDroppedPdf.getState().files).toEqual(files)
  })

  it('keeps selection across views and allows removing or clearing the selection', async () => {
    await open({ '/files': page(['alpha']) })
    const checkbox = () => screen.getByRole('checkbox', { name: DOCUMENT_LABELS.selectFile('alpha.pdf') })
    await screen.findByText('alpha.pdf')
    await userEvent.click(checkbox())
    await userEvent.click(screen.getByRole('radio', { name: 'Mosaic' }))
    expect(checkbox()).toBeChecked()
    await userEvent.click(checkbox())
    expect(checkbox()).not.toBeChecked()
    await userEvent.click(checkbox())
    await userEvent.click(screen.getByRole('button', { name: DOCUMENT_LABELS.clearSelection }))
    expect(checkbox()).not.toBeChecked()
    await userEvent.click(screen.getByRole('radio', { name: 'List' }))
    expect(await screen.findByRole('table')).toBeVisible()
  })

  it('loads more pages', async () => {
    const { get } = await open({
      '/files': (init: ApiInit) => (init.params.query.cursor ? page(['gamma']) : page(['alpha'], 'next')),
    })
    expect(await screen.findByText('1+ documents')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(await screen.findByText('gamma.pdf')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Next' })).not.toBeInTheDocument()
    expect(get).toHaveBeenCalledWith(
      '/files',
      expect.objectContaining({ params: { query: expect.objectContaining({ cursor: 'next' }) } }),
    )
  })

  it('filters by status through the address', async () => {
    const { router, get } = await open({ '/files': page(['alpha']) })
    await screen.findByText('alpha.pdf')
    await userEvent.click(screen.getByRole('radio', { name: DOCUMENTS_COPY.failed }))
    await waitFor(() => expect(router.state.location.search).toEqual({ status: 'failed' }))
    await waitFor(() =>
      expect(get).toHaveBeenCalledWith(
        '/files',
        expect.objectContaining({ params: { query: expect.objectContaining({ status: ['failed'] }) } }),
      ),
    )
  })

  it('shows the active search and clears it', async () => {
    const { router } = await open({ '/files': page(['alpha']) }, '/documents?q=alp')
    expect(await screen.findByText(DOCUMENTS_COPY.resultsFor('alp'))).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: DOCUMENTS_COPY.clearSearch }))
    await waitFor(() => expect(router.state.location.search).toEqual({}))
  })

  it('offers to clear the filters when nothing matches, keeping the folder', async () => {
    const { router } = await open({ '/files': page([]), '/folders': folders }, '/documents?status=failed&folder=f1')
    expect(await screen.findByText(DOCUMENTS_COPY.noMatchTitle)).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Alpha' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: DOCUMENTS_COPY.clearFilters }))
    await waitFor(() => expect(router.state.location.search).toEqual({ folder: 'f1' }))
    expect(await screen.findByText(DOCUMENTS_COPY.emptyFolders.folder.title)).toBeInTheDocument()
  })

  it('clears every filter when no folder is open', async () => {
    const { router } = await open({ '/files': page([]) }, '/documents?q=zzz')
    await userEvent.click(await screen.findByRole('button', { name: DOCUMENTS_COPY.clearFilters }))
    await waitFor(() => expect(router.state.location.search).toEqual({}))
  })

  it('says when the unsorted folder is empty, and shows all documents from there', async () => {
    const { router } = await open({ '/files': page([]) }, `/documents?folder=${UNSORTED_FOLDER}`)
    expect(await screen.findByText(DOCUMENTS_COPY.emptyFolders.unsorted.title)).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: DOCUMENTS_COPY.unsortedTitle })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: DOCUMENTS_COPY.showAll }))
    await waitFor(() => expect(router.state.location.search).toEqual({}))
  })

  it('says when the folder does not exist, with no list', async () => {
    await open({ '/files': page(['alpha']), '/folders': folders }, '/documents?folder=gone')
    expect(await screen.findByText(DOCUMENTS_COPY.emptyFolders['missing-folder'].title)).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: DOCUMENTS_COPY.folderTitle })).toBeInTheDocument()
    expect(screen.queryByText(/^\d+\+? documents?$/)).not.toBeInTheDocument()
    expect(screen.queryByText('alpha.pdf')).not.toBeInTheDocument()
  })

  it('says it could not load', async () => {
    await open({ '/files': new Failure(500) })
    expect(await screen.findByText(DOCUMENTS_COPY.loadFailed)).toBeInTheDocument()
  })
})
