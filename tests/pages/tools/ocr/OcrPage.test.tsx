import { screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { OCR_COPY } from '@/pages/tools/ocr/constants/ocrCopy'
import OcrPage from '@/pages/tools/ocr/OcrPage'
import { renderPage } from '@support/renderPage'

const { seen } = vi.hoisted(() => ({ seen: { stored: [] as string[], form: [] as unknown[] } }))
vi.mock('@/pages/tools/ocr/components/ExtractForm', () => ({
  default: (props: { stored: unknown }) => {
    seen.form.push(props.stored)
    return 'extract-form '
  },
}))
vi.mock('@/pages/tools/ocr/components/StoredExtract', () => ({
  default: ({ fileId }: { fileId: string }) => {
    seen.stored.push(fileId)
    return `stored-extract-${fileId} `
  },
}))
vi.mock('@/pages/tools/ocr/components/RecentExtractions', () => ({ default: () => 'recent-extractions' }))

const show = (url = '/tools/ocr') =>
  renderPage(<OcrPage />, { path: '/tools/ocr', url, validateSearch: (search) => ({ file: typeof search.file === 'string' ? search.file : undefined }) })

beforeEach(() => {
  seen.stored = []
  seen.form = []
})

describe('OcrPage', () => {
  it('has a title and a description', async () => {
    await show()
    expect(screen.getByRole('heading', { level: 1, name: OCR_COPY.title })).toBeInTheDocument()
    expect(screen.getByText(OCR_COPY.description)).toBeInTheDocument()
  })

  it('shows the form for a new file, and the recent extractions', async () => {
    await show()
    expect(screen.getByText(/extract-form/)).toBeInTheDocument()
    expect(screen.getByText(/recent-extractions/)).toBeInTheDocument()
    expect(seen.form).toEqual([null])
    expect(seen.stored).toEqual([])
  })

  it('shows the form with the document of the link chosen', async () => {
    await show('/tools/ocr?file=file-1')
    expect(screen.getByText(/stored-extract-file-1/)).toBeInTheDocument()
    expect(screen.queryByText(/^extract-form/)).not.toBeInTheDocument()
    expect(seen.stored).toContain('file-1')
  })
})
