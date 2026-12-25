import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import StoredTranslate from '@/pages/translate/components/StoredTranslate'
import { TRANSLATE_LABELS } from '@/shared/constants/translateLabels'
import { makeFile } from '@support/factories'
import { Failure, mockGet } from '@support/mockApi'
import { renderWithRouter } from '@support/renderWithRouter'

vi.mock('@/pages/translate/components/TranslateCard', () => ({
  default: ({ stored }: { stored: { id: string } | null }) => <p>{`card of ${stored?.id ?? 'nothing'}`}</p>,
}))

describe('StoredTranslate', () => {
  it('shows the form for the document once it is loaded', async () => {
    const get = mockGet({ '/files/{file_id}': makeFile({ id: 'file-1' }) })
    await renderWithRouter(<StoredTranslate fileId="file-1" />)
    expect(await screen.findByText('card of file-1')).toBeInTheDocument()
    expect(get).toHaveBeenCalledWith('/files/{file_id}', expect.objectContaining({ params: { path: { file_id: 'file-1' } } }))
  })

  it('shows a placeholder while the document loads', async () => {
    mockGet({ '/files/{file_id}': () => new Promise(() => undefined) })
    await renderWithRouter(<StoredTranslate fileId="file-1" />)
    expect(screen.queryByText(/^card of/)).not.toBeInTheDocument()
    expect(screen.queryByText(TRANSLATE_LABELS.documentFailed)).not.toBeInTheDocument()
  })

  it('says the document could not be loaded, offers the empty form, and retries', async () => {
    mockGet({ '/files/{file_id}': new Failure(500) })
    await renderWithRouter(<StoredTranslate fileId="file-1" />)
    expect(await screen.findByText(TRANSLATE_LABELS.documentFailed)).toBeInTheDocument()
    expect(screen.getByText('card of nothing')).toBeInTheDocument()
    mockGet({ '/files/{file_id}': makeFile({ id: 'file-1' }) })
    await userEvent.click(screen.getByRole('button', { name: TRANSLATE_LABELS.retry }))
    expect(await screen.findByText('card of file-1')).toBeInTheDocument()
    expect(screen.queryByText(TRANSLATE_LABELS.documentFailed)).not.toBeInTheDocument()
  })
})
