import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { validateStorageSearch } from '@/app/searchParams'
import type { StorageContentProps } from '@/pages/storage/components/StorageContent'
import { STORAGE_COPY } from '@/pages/storage/constants/storageCopy'
import StoragePage from '@/pages/storage/StoragePage'
import { MB, makeFile } from '@support/factories'
import { Failure, mockGet } from '@support/mockApi'
import type { ApiInit } from '@support/queryWrapper'
import { renderPage } from '@support/renderPage'
import { DOCUMENT_LABELS } from '@/shared/constants/documentLabels'
import { useDroppedPdf } from '@/shared/stores/useDroppedPdf'
import { useMoveToFolder } from '@/shared/stores/useMoveToFolder'

const seen = vi.hoisted(() => ({ content: undefined as unknown }))
vi.mock('@/pages/storage/components/StorageSummary', () => ({ default: () => <p>storage summary</p> }))
vi.mock('@/pages/storage/components/StorageContent', () => ({
  default: (props: StorageContentProps) => {
    seen.content = props
    return <p>{`content of ${props.rows.map((file) => file.name).join(', ')}`}</p>
  },
}))

const alpha = makeFile({ id: 'a', name: 'Alpha.pdf', size_bytes: 1 * MB, page_count: 5 })
const beta = makeFile({ id: 'b', name: 'beta.pdf', size_bytes: 3 * MB, page_count: 2 })
const gamma = makeFile({ id: 'c', name: 'gamma.pdf', size_bytes: 2 * MB, page_count: 9 })
const all = [alpha, beta, gamma]
const content = () => seen.content as StorageContentProps

beforeEach(() => {
  useDroppedPdf.getState().setStored([])
  useMoveToFolder.getState().close()
})

const open = async (url = '/storage', routes: Parameters<typeof mockGet>[0] = {}) => {
  const get = mockGet({
    '/files': (init: ApiInit) => {
      const request = init.params.query.q
      const q = typeof request === 'string' ? request.trim().toLowerCase() : ''
      return { items: q ? all.filter((file) => file.name.toLowerCase().includes(q)) : all, next_cursor: null }
    },
    ...routes,
  })
  const view = await renderPage(<StoragePage />, { path: '/storage', url, validateSearch: validateStorageSearch })
  return { ...view, get }
}

describe('StoragePage', () => {
  it('has a title, the summary, and the documents with the largest first', async () => {
    await open()
    expect(screen.getByRole('heading', { level: 1, name: STORAGE_COPY.title })).toBeInTheDocument()
    expect(screen.getByText('storage summary')).toBeInTheDocument()
    expect(await screen.findByText('content of beta.pdf, gamma.pdf, Alpha.pdf')).toBeInTheDocument()
    expect(content()).toMatchObject({
      isPending: false,
      error: null,
      totalCount: 3,
      totalBytes: 6 * MB,
      toDelete: null,
    })
  })

  it('links to a new translation', async () => {
    await open()
    expect(screen.getByRole('link', { name: /new translation/i })).toHaveAttribute('href', '/translate')
  })

  it('counts the documents, and says how many match', async () => {
    await open()
    expect(await screen.findByText('3 documents')).toBeInTheDocument()
    await userEvent.type(screen.getByRole('searchbox', { name: STORAGE_COPY.search }), 'alp')
    expect(await screen.findByText('1 of 3 documents')).toBeInTheDocument()
  })

  it('counts nothing while loading, or when nothing is stored', async () => {
    await open('/storage', { '/files': { items: [], next_cursor: null } })
    await waitFor(() => expect(content().isPending).toBe(false))
    expect(screen.queryByText(/^\d+ documents?$/)).not.toBeInTheDocument()
  })

  it('shows no count while the documents load', async () => {
    await open('/storage', { '/files': () => new Promise(() => undefined) })
    expect(content()).toMatchObject({ isPending: true, totalCount: 0 })
    expect(screen.queryByText(/documents?$/)).not.toBeInTheDocument()
  })

  it('sorts through the address', async () => {
    const { router } = await open()
    await userEvent.click(screen.getByRole('combobox', { name: STORAGE_COPY.sort }))
    await userEvent.click(await screen.findByRole('option', { name: 'Name, A to Z' }))
    await waitFor(() => expect(router.state.location.search).toEqual({ sort: 'name' }))
    await waitFor(() => expect(content().rows.map((file) => file.name)).toEqual(['Alpha.pdf', 'beta.pdf', 'gamma.pdf']))
  })

  it('starts from the sort in the address', async () => {
    await open('/storage?sort=pages')
    await waitFor(() => expect(content().rows.map((file) => file.name)).toEqual(['gamma.pdf', 'Alpha.pdf', 'beta.pdf']))
  })

  it('switches between list and mosaic through the address', async () => {
    const { router } = await open()
    await userEvent.click(screen.getByRole('radio', { name: 'Mosaic' }))
    await waitFor(() => expect(router.state.location.search).toEqual({ view: 'mosaic' }))
    expect(content().view).toBe('mosaic')
    await userEvent.click(screen.getByRole('radio', { name: 'List' }))
    await waitFor(() => expect(router.state.location.search).toEqual({}))
  })

  it('uses the selected storage files to start one batch translation', async () => {
    const { router } = await open()
    await screen.findByText('content of beta.pdf, gamma.pdf, Alpha.pdf')
    content().onToggleSelected?.(alpha, true)
    content().onToggleSelected?.(beta, true)
    await waitFor(() => expect([...(content().selectedIds ?? [])].sort()).toEqual(['a', 'b']))
    await userEvent.click(screen.getByRole('button', { name: DOCUMENT_LABELS.translateSelected }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/translate'))
    expect(useDroppedPdf.getState().stored.map((file) => file.id)).toEqual(['a', 'b'])
  })

  it('uses the selected storage files for a batch folder move', async () => {
    await open()
    await screen.findByText('content of beta.pdf, gamma.pdf, Alpha.pdf')
    content().onToggleSelected?.(alpha, true)
    content().onToggleSelected?.(beta, true)
    await waitFor(() => expect([...(content().selectedIds ?? [])].sort()).toEqual(['a', 'b']))
    await userEvent.click(screen.getByRole('button', { name: DOCUMENT_LABELS.moveSelected }))
    expect(useMoveToFolder.getState().files.map((file) => file.id)).toEqual(['a', 'b'])
  })

  it('filters by name through the address, and clears the search', async () => {
    const { router, get } = await open()
    await userEvent.type(screen.getByRole('searchbox', { name: STORAGE_COPY.search }), 'ALP')
    await waitFor(() => expect(router.state.location.search).toEqual({ q: 'ALP' }))
    await waitFor(() => expect(content().rows.map((file) => file.name)).toEqual(['Alpha.pdf']))
    expect(get).toHaveBeenCalledWith(
      '/files',
      expect.objectContaining({ params: { query: expect.objectContaining({ q: 'ALP', limit: 200 }) } }),
    )
    await userEvent.clear(screen.getByRole('searchbox', { name: STORAGE_COPY.search }))
    await waitFor(() => expect(router.state.location.search).toEqual({}))
  })

  it('clears the search when the content asks to', async () => {
    const { router } = await open('/storage?q=zzz')
    await waitFor(() => expect(content().rows).toEqual([]))
    content().onClearSearch()
    await waitFor(() => expect(router.state.location.search).toEqual({}))
  })

  it('keeps the document to delete until it is closed', async () => {
    await open()
    await waitFor(() => expect(content().rows).toHaveLength(3))
    content().onDelete(alpha)
    await waitFor(() => expect(content().toDelete).toEqual(alpha))
    content().onDelete(null)
    await waitFor(() => expect(content().toDelete).toBeNull())
  })

  it('hands on the failure to load, and loads again on retry', async () => {
    await open('/storage', { '/files': new Failure(500) })
    await waitFor(() => expect(content().error).not.toBeNull())
    mockGet({ '/files': { items: [alpha], next_cursor: null } })
    content().onRetry()
    await waitFor(() => expect(content().totalCount).toBe(1))
  })

  it('retries both the all-files total and the backend search after a filtered failure', async () => {
    let failSearch = true
    const { get } = await open('/storage?q=alp', {
      '/files': (init: ApiInit) => {
        const q = init.params.query.q
        if (q && failSearch) return new Failure(500)
        const matches =
          typeof q === 'string' ? all.filter((file) => file.name.toLowerCase().includes(q.toLowerCase())) : all
        return { items: matches, next_cursor: null }
      },
    })
    await waitFor(() => expect(content().error).not.toBeNull())
    expect(get).toHaveBeenCalledWith(
      '/files',
      expect.objectContaining({ params: { query: expect.objectContaining({ q: 'alp', limit: 200 }) } }),
    )
    failSearch = false
    content().onRetry()
    await waitFor(() => expect(content().rows.map((file) => file.name)).toEqual(['Alpha.pdf']))
  })
})
