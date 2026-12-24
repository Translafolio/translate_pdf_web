import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import StoredExtract from '@/pages/tools/ocr/components/StoredExtract'
import { OCR_COPY } from '@/pages/tools/ocr/constants/ocrCopy'
import { TRANSLATE_LABELS } from '@/shared/constants/translateLabels'
import { makeFile } from '@support/factories'
import { Failure, mockGet } from '@support/mockApi'
import { renderPage } from '@support/renderPage'

const { form } = vi.hoisted(() => ({ form: { stored: undefined as unknown } }))
vi.mock('@/pages/tools/ocr/components/ExtractForm', () => ({
  default: (props: { stored: { name: string } | null }) => {
    form.stored = props.stored
    return props.stored ? `form-for-${props.stored.name}` : 'form-for-a-new-file'
  },
}))

beforeEach(() => {
  form.stored = undefined
})
const show = () => renderPage(<StoredExtract fileId="file-1" />, { path: '/tools/ocr' })

describe('StoredExtract', () => {
  it('shows a placeholder while the document loads', async () => {
    mockGet({ '/files/{file_id}': () => new Promise(() => undefined) })
    const { container } = await show()
    expect(container.querySelector('[class*="skeleton" i]')).not.toBeNull()
    expect(screen.queryByText(/^form-for/)).not.toBeInTheDocument()
  })

  it('shows the form with the document chosen', async () => {
    const file = makeFile({ id: 'file-1', name: 'stored.pdf' })
    mockGet({ '/files/{file_id}': file })
    await show()
    expect(await screen.findByText('form-for-stored.pdf')).toBeInTheDocument()
    expect(form.stored).toEqual(file)
  })

  it('says the document could not load, with the form for a new file', async () => {
    mockGet({ '/files/{file_id}': new Failure(500) })
    await show()
    expect(await screen.findByText(TRANSLATE_LABELS.documentFailed)).toBeInTheDocument()
    expect(screen.getByText('form-for-a-new-file')).toBeInTheDocument()
  })

  it('tries again, and shows the form with the document', async () => {
    mockGet({ '/files/{file_id}': new Failure(500) })
    await show()
    await screen.findByText(TRANSLATE_LABELS.documentFailed)
    mockGet({ '/files/{file_id}': makeFile({ id: 'file-1', name: 'stored.pdf' }) })
    await userEvent.click(screen.getByRole('button', { name: OCR_COPY.retry }))
    await waitFor(() => expect(screen.queryByText(TRANSLATE_LABELS.documentFailed)).not.toBeInTheDocument())
    expect(screen.getByText('form-for-stored.pdf')).toBeInTheDocument()
  })
})
