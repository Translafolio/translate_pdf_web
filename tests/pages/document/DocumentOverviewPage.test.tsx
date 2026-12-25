import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { OverviewContentProps } from '@/pages/document/components/OverviewContent'
import { OVERVIEW_COPY } from '@/pages/document/constants/overviewCopy'
import DocumentOverviewPage from '@/pages/document/DocumentOverviewPage'
import { DELETE_LABELS, DOCUMENT_LABELS } from '@/shared/constants/documentLabels'
import type { Folder } from '@/shared/models/api'
import * as downloads from '@/shared/utils/api/downloadPdf'
import { makeFile, makeRun } from '@support/factories'
import { Failure, mockGet } from '@support/mockApi'
import { apiOk, spyApi } from '@support/queryWrapper'
import { renderPage } from '@support/renderPage'

const seen = vi.hoisted(() => ({ content: undefined as unknown }))
vi.mock('@/pages/document/components/OverviewContent', () => ({
  default: (props: object) => {
    seen.content = props
    return <span>overview content</span>
  },
}))

const folders = [{ id: 'f1', name: 'Alpha', file_count: 1 }] as Folder[]
const file = (changes = {}) => makeFile({ id: 'file-1', name: 'book.pdf', ...changes })
const done = makeRun({ id: 'run-1', file_id: 'file-1', status: 'completed' })
const content = () => seen.content as OverviewContentProps

const open = async (routes: Parameters<typeof mockGet>[0] = {}) => {
  const get = mockGet({
    '/files/{file_id}': file(),
    '/runs': { items: [done], next_cursor: null },
    '/folders': folders,
    ...routes,
  })
  const result = await renderPage(<DocumentOverviewPage />, { path: '/documents/$fileId', url: '/documents/file-1' })
  return { ...result, get }
}

beforeEach(() => {
  seen.content = undefined
})

describe('DocumentOverviewPage', () => {
  it('shows the document with its content', async () => {
    const { get } = await open()
    expect(await screen.findByRole('heading', { level: 1, name: 'book.pdf' })).toBeInTheDocument()
    expect(await screen.findByText('overview content')).toBeInTheDocument()
    expect(get).toHaveBeenCalledWith('/files/{file_id}', expect.objectContaining({ params: { path: { file_id: 'file-1' } } }))
    await waitFor(() => expect(content().runs).toEqual([done]))
    expect(content()).toMatchObject({ file: expect.objectContaining({ id: 'file-1' }), latest: done, runsPending: false, folder: null })
  })

  it('shows placeholders while the document loads', async () => {
    await open({ '/files/{file_id}': () => new Promise(() => undefined) })
    expect(screen.getByRole('heading', { level: 1, name: OVERVIEW_COPY.fallbackTitle })).toBeInTheDocument()
    expect(document.querySelector('[aria-busy="true"]')).not.toBeNull()
    expect(screen.queryByText('overview content')).not.toBeInTheDocument()
  })

  it('says when the document does not exist', async () => {
    await open({ '/files/{file_id}': new Failure(404, 'not_found') })
    expect(await screen.findByText(OVERVIEW_COPY.notFoundText)).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: OVERVIEW_COPY.notFoundTitle })).toBeInTheDocument()
    expect(screen.queryByText('overview content')).not.toBeInTheDocument()
  })

  it('says it could not load, and retries', async () => {
    await open({ '/files/{file_id}': new Failure(500) })
    expect(await screen.findByText(OVERVIEW_COPY.loadFailed)).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: OVERVIEW_COPY.fallbackTitle })).toBeInTheDocument()
    mockGet({ '/files/{file_id}': file(), '/runs': { items: [], next_cursor: null } })
    await userEvent.click(screen.getByRole('button', { name: OVERVIEW_COPY.retry }))
    expect(await screen.findByRole('heading', { level: 1, name: 'book.pdf' })).toBeInTheDocument()
  })

  it('finds the folder of the document, and shows it in the breadcrumb', async () => {
    await open({ '/files/{file_id}': file({ folder_id: 'f1' }) })
    expect(await screen.findByRole('link', { name: 'Alpha' })).toHaveAttribute('href', '/documents?folder=f1')
    expect(content().folder).toMatchObject({ id: 'f1' })
  })

  it('has no folder when the document is in none that is loaded', async () => {
    await open({ '/files/{file_id}': file({ folder_id: 'f1' }), '/folders': new Failure(500) })
    await screen.findByText('overview content')
    expect(content().folder).toBeNull()
  })

  it('uses the file’s own latest run until the runs load', async () => {
    const own = makeRun({ id: 'own', status: 'completed' })
    await open({ '/files/{file_id}': file({ latest_run: own }), '/runs': () => new Promise(() => undefined) })
    await screen.findByText('overview content')
    expect(content()).toMatchObject({ latest: own, runsPending: true })
  })

  it('has no latest run for a document never translated', async () => {
    await open({ '/runs': { items: [], next_cursor: null } })
    await waitFor(() => expect(content()?.runs).toEqual([]))
    expect(content().latest).toBeNull()
  })

  it('reloads the runs on request', async () => {
    const { get } = await open()
    await waitFor(() => expect(content()?.runs).toEqual([done]))
    const calls = () => get.mock.calls.filter(([path, init]) => path === '/runs' && init.params.query.file_id === 'file-1').length
    const before = calls()
    content().onReloadRuns()
    await waitFor(() => expect(calls()).toBeGreaterThan(before))
  })

  describe('downloads and deletion', () => {
    const actions = async () => userEvent.click(await screen.findByRole('button', { name: DOCUMENT_LABELS.actionsFor('book.pdf') }))

    it('downloads the original and the translation', async () => {
      const download = vi.spyOn(downloads, 'downloadPdf').mockResolvedValue(undefined)
      await open()
      await actions()
      await userEvent.click(await screen.findByRole('menuitem', { name: DOCUMENT_LABELS.downloadOriginal }))
      await waitFor(() => expect(download).toHaveBeenCalledWith('/files/file-1/content', 'book.pdf'))
      await actions()
      await userEvent.click(await screen.findByRole('menuitem', { name: DOCUMENT_LABELS.downloadTranslation }))
      await waitFor(() => expect(download).toHaveBeenCalledWith('/runs/run-1/result', 'book (EN).pdf'))
    })

    it('says when a download failed', async () => {
      vi.spyOn(downloads, 'downloadPdf').mockRejectedValue(new Error('offline'))
      await open()
      await actions()
      await userEvent.click(await screen.findByRole('menuitem', { name: DOCUMENT_LABELS.downloadOriginal }))
      expect(await screen.findByRole('alert')).toHaveTextContent(OVERVIEW_COPY.download)
    })

    it('deletes the document and goes back to the list', async () => {
      const del = spyApi('DELETE').mockReturnValue(apiOk(undefined))
      const { router } = await open()
      await actions()
      await userEvent.click(await screen.findByRole('menuitem', { name: DOCUMENT_LABELS.delete }))
      await userEvent.click(await screen.findByRole('button', { name: DELETE_LABELS.confirm }))
      await waitFor(() => expect(router.state.location.pathname).toBe('/documents'))
      expect(del).toHaveBeenCalledWith('/files/{file_id}', { params: { path: { file_id: 'file-1' } } })
    })

    it('keeps the document when the deletion is canceled', async () => {
      const { router } = await open()
      await actions()
      await userEvent.click(await screen.findByRole('menuitem', { name: DOCUMENT_LABELS.delete }))
      await userEvent.click(await screen.findByRole('button', { name: DELETE_LABELS.cancel }))
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
      expect(router.state.location.pathname).toBe('/documents/file-1')
    })
  })
})
