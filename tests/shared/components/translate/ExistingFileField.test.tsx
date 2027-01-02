import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { makeFile } from '@support/factories'
import { TRANSLATE_LABELS } from '@/shared/constants/translateLabels'
import ExistingFileField from '@/shared/components/translate/ExistingFileField'
import { useFilePages } from '@/shared/hooks/useFiles'
vi.mock('@/shared/hooks/useFiles', () => ({ useFilePages: vi.fn() }))
const stored = makeFile({
  id: 'file-9',
  name: 'saved.pdf',
  page_count: 12,
  size_bytes: 2048,
  created_at: '2026-06-01T10:00:00Z',
})
const refetch = vi.fn()
const more = vi.fn()
const ready = {
  data: { pages: [{ items: [stored], next_cursor: null }] },
  isError: false,
  isSuccess: true,
  isPending: false,
  isFetching: false,
  hasNextPage: false,
  refetch,
  fetchNextPage: more,
}
const answer = (changes: Partial<typeof ready> = {}) =>
  vi.mocked(useFilePages).mockReturnValue({ ...ready, ...changes } as unknown as ReturnType<typeof useFilePages>)
const field = (props: Partial<React.ComponentProps<typeof ExistingFileField>> = {}) =>
  render(<ExistingFileField selected={null} onFileChange={vi.fn()} {...props} />)
beforeEach(() => {
  vi.clearAllMocks()
  answer()
})
describe('ExistingFileField', () => {
  it('says it could not load, and tries again', async () => {
    answer({ isError: true, data: { pages: [] } })
    field()
    expect(screen.getByText(TRANSLATE_LABELS.existingFailed)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: TRANSLATE_LABELS.retry }))
    expect(refetch).toHaveBeenCalled()
  })
  it('says there are no documents', () => {
    answer({ data: { pages: [] } })
    field()
    expect(screen.getByText(TRANSLATE_LABELS.existingEmpty)).toBeInTheDocument()
  })
  it('shows that the initial page is loading', () => {
    vi.mocked(useFilePages).mockReturnValue({
      ...ready,
      data: undefined,
      isSuccess: false,
      isPending: true,
    } as unknown as ReturnType<typeof useFilePages>)
    field()
    const select = screen.getByRole('button', { name: TRANSLATE_LABELS.existingFile })
    expect(select).toBeDisabled()
    expect(select).toHaveTextContent(TRANSLATE_LABELS.existingLoading)
  })
  it('picks a document and retains its details independently of the visible results', async () => {
    const onFileChange = vi.fn()
    const view = field({ onFileChange, error: 'Choose one of your documents.' })
    await userEvent.click(screen.getByRole('button', { name: TRANSLATE_LABELS.existingFile }))
    await userEvent.click(await screen.findByRole('option', { name: /saved\.pdf/ }))
    expect(onFileChange).toHaveBeenCalledWith(stored)
    answer({ data: { pages: [] } })
    view.rerender(<ExistingFileField selected={stored} onFileChange={onFileChange} />)
    expect(screen.getByRole('button', { name: TRANSLATE_LABELS.existingFile })).toHaveTextContent('saved.pdf')
    expect(screen.getByRole('button', { name: TRANSLATE_LABELS.existingFile })).toHaveAccessibleDescription(/12 pages/)
  })
  it('sends searches to the server with a 20-file limit and loads the next cursor page on request', async () => {
    answer({ hasNextPage: true })
    field()
    expect(useFilePages).toHaveBeenCalledWith({ q: '' }, 20)
    await userEvent.click(screen.getByRole('button', { name: TRANSLATE_LABELS.existingFile }))
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'server term' } })
    expect(useFilePages).toHaveBeenLastCalledWith({ q: 'server term' }, 20)
    // Results are already matched by the server, so the client must not discard them.
    expect(screen.getByRole('option', { name: /saved.pdf/ })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Load more' }))
    expect(more).toHaveBeenCalledOnce()
  })
  it('keeps a failed search editable and retries inside the dropdown', async () => {
    const view = field()
    await userEvent.click(screen.getByRole('button', { name: TRANSLATE_LABELS.existingFile }))
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'missing' } })
    answer({ isError: true, data: { pages: [] } })
    view.rerender(<ExistingFileField selected={null} onFileChange={vi.fn()} />)
    expect(screen.getByRole('combobox')).toHaveValue('missing')
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(refetch).toHaveBeenCalledOnce()
    answer({ data: { pages: [] } })
    view.rerender(<ExistingFileField selected={null} onFileChange={vi.fn()} />)
    expect(screen.getByText('No matches')).toBeInTheDocument()
  })
  it('retains existing options when a background refresh fails', () => {
    answer({ isError: true })
    field({ selected: stored })
    expect(screen.getByRole('button', { name: TRANSLATE_LABELS.existingFile })).toHaveTextContent('saved.pdf')
  })
})
