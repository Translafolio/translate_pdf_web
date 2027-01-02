import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import TranslateCard from '@/pages/translate/components/TranslateCard'
import { TRANSLATE_LABELS } from '@/shared/constants/translateLabels'
import type { PdfFile } from '@/shared/models/api'
import { useDroppedPdf } from '@/shared/stores/useDroppedPdf'
import { makeFile } from '@support/factories'
import { mockGet } from '@support/mockApi'
import { renderPage } from '@support/renderPage'

type FormProps = {
  stored: { id: string } | null
  upload: File | null
  onSubmitted: (fileId: string | null) => void
  id: string
}

vi.mock('@/shared/components/translate/TranslateForm', () => ({
  default: ({ id, stored, upload, onSubmitted }: FormProps) => (
    <form
      id={id}
      onSubmit={(event) => {
        event.preventDefault()
        onSubmitted(stored?.id ?? null)
      }}
    >
      <output>{`stored:${stored?.id ?? 'none'} upload:${upload?.name ?? 'none'}`}</output>
    </form>
  ),
}))

const open = (stored: PdfFile | null = null, before: string[] = []) =>
  renderPage(<TranslateCard stored={stored} />, { path: '/translate', before })

beforeEach(() => {
  useDroppedPdf.getState().setFile(null)
  mockGet({ '/llm-settings': { id: 's1' } })
})

describe('TranslateCard', () => {
  it('counts selected documents', async () => {
    useDroppedPdf.getState().setStored([makeFile(), makeFile()])
    await open()
    expect(await screen.findByText('Translate 2 files')).toBeVisible()
  })
  it('starts an empty form, and the dropped PDF fills it', async () => {
    useDroppedPdf.getState().setFile(new File(['x'], 'dropped.pdf', { type: 'application/pdf' }))
    await open()
    expect(await screen.findByText('stored:none upload:dropped.pdf')).toBeInTheDocument()
  })

  it('ignores the dropped PDF for a document of the account', async () => {
    useDroppedPdf.getState().setFile(new File(['x'], 'dropped.pdf'))
    await open(makeFile({ id: 'file-1' }))
    expect(await screen.findByText('stored:file-1 upload:none')).toBeInTheDocument()
  })

  it('forgets the dropped PDF when the visit ends', async () => {
    useDroppedPdf.getState().setFile(new File(['x'], 'dropped.pdf'))
    const { unmount } = await open()
    await screen.findByText('stored:none upload:dropped.pdf')
    unmount()
    expect(useDroppedPdf.getState().file).toBeNull()
  })

  it('goes to the documents once a new PDF is submitted', async () => {
    const { router } = await open()
    await screen.findByText('stored:none upload:none')
    await userEvent.click(screen.getByRole('button', { name: TRANSLATE_LABELS.submit }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/documents'))
  })

  it('goes to the page of the document once it is submitted', async () => {
    const { router } = await open(makeFile({ id: 'file-1' }))
    await screen.findByText('stored:file-1 upload:none')
    await userEvent.click(screen.getByRole('button', { name: TRANSLATE_LABELS.submit }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/documents/file-1'))
  })

  it('cancels to the home page when there is no page before', async () => {
    const { router } = await open()
    await screen.findByText('stored:none upload:none')
    await userEvent.click(screen.getByRole('button', { name: TRANSLATE_LABELS.cancel }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/'))
  })

  it('goes back on cancel when there is a page before', async () => {
    const { router } = await open(null, ['/documents'])
    await screen.findByText('stored:none upload:none')
    await userEvent.click(screen.getByRole('button', { name: TRANSLATE_LABELS.cancel }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/documents'))
  })

  it('can submit with saved model settings', async () => {
    await open()
    await screen.findByText('stored:none upload:none')
    await waitFor(() => expect(screen.getByRole('button', { name: TRANSLATE_LABELS.submit })).toBeEnabled())
  })

  it('cannot submit without saved model settings', async () => {
    mockGet()
    await open()
    await screen.findByText('stored:none upload:none')
    await waitFor(() => expect(screen.getByRole('button', { name: TRANSLATE_LABELS.submit })).toBeDisabled())
  })
})
