import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ExtractionBody from '@/pages/tools/ocr/components/ExtractionBody'
import { EXTRACTION_COPY } from '@/pages/tools/ocr/constants/ocrCopy'
import type { TextExtraction } from '@/shared/models/api'
import { makeExtraction, makeFile } from '@support/factories'

type Seen = Record<string, Record<string, unknown> | undefined>
const { seen, stub, extraction, file, cancel } = vi.hoisted(() => {
  const seen: Seen = {}
  return {
  seen,
  stub: (name: string) => (props: Record<string, unknown>) => {
    seen[name] = props
    return `${name} `
  },
  extraction: { data: undefined as unknown, isPending: false, error: null as Error | null, refetch: vi.fn() },
  file: { data: undefined as unknown },
  cancel: { mutate: vi.fn(), isPending: false, isSuccess: false, isError: false, error: null as unknown },
  }
})

vi.mock('@/pages/tools/ocr/hooks/useExtraction', () => ({ useExtraction: () => extraction }))
vi.mock('@/pages/tools/ocr/hooks/useCancelExtraction', () => ({ useCancelExtraction: () => cancel }))
vi.mock('@/shared/hooks/useFiles', () => ({ useFile: () => file }))
vi.mock('@/pages/tools/ocr/components/ExtractionHeader', () => ({ default: stub('header') }))
vi.mock('@/pages/tools/ocr/components/ExtractionFailure', () => ({ default: stub('failure') }))
vi.mock('@/pages/tools/ocr/components/ExtractionDetails', () => ({ default: stub('details') }))
vi.mock('@/pages/tools/ocr/components/ExtractionProgress', () => ({ default: stub('progress') }))
vi.mock('@/pages/tools/ocr/components/ExtractedText', () => ({ default: stub('text') }))
vi.mock('@/pages/tools/ocr/components/ExtractionProblem', () => ({ default: stub('problem') }))

const loaded = (changes: Partial<TextExtraction> = {}) => {
  extraction.data = makeExtraction({ id: 'ext-1', file_id: 'file-1', ...changes })
}
const call = (fn: unknown) => (fn as () => void)()
const show = () => render(<ExtractionBody extractionId="ext-1" />)

beforeEach(() => {
  vi.clearAllMocks()
  for (const key of Object.keys(seen)) delete seen[key]
  Object.assign(extraction, { data: undefined, isPending: false, error: null })
  Object.assign(file, { data: undefined })
  Object.assign(cancel, { isPending: false, isSuccess: false, isError: false, error: null })
})

describe('ExtractionBody', () => {
  it('shows placeholders while the extraction loads', () => {
    extraction.isPending = true
    const { container } = show()
    expect(container.querySelectorAll('[class*="skeleton" i]')).toHaveLength(2)
    expect(seen.header).toBeUndefined()
    expect(seen.problem).toBeUndefined()
  })

  it('shows why it could not load, and tries again', () => {
    extraction.error = new Error('offline')
    show()
    expect(seen.problem?.error).toBe(extraction.error)
    call(seen.problem?.onRetry)
    expect(extraction.refetch).toHaveBeenCalledTimes(1)
    expect(seen.header).toBeUndefined()
  })

  it('keeps showing the extraction when only a later read failed', () => {
    loaded({ status: 'running' })
    extraction.error = new Error('offline')
    show()
    expect(seen.header).toBeDefined()
    expect(seen.problem).toBeUndefined()
  })

  describe('an unfinished extraction', () => {
    it('shows its header, details and progress, but no text', () => {
      loaded({ status: 'running' })
      show()
      expect(seen.header?.extraction).toBe(extraction.data)
      expect(seen.failure?.extraction).toBe(extraction.data)
      expect(seen.details?.extraction).toBe(extraction.data)
      expect(seen.progress?.extraction).toBe(extraction.data)
      expect(seen.text).toBeUndefined()
    })

    it('also shows progress while it waits', () => {
      loaded({ status: 'queued' })
      show()
      expect(seen.progress).toBeDefined()
    })

    it('shows the document once it is loaded, with its page count', () => {
      loaded({ status: 'running' })
      file.data = makeFile({ name: 'book.pdf', page_count: 12 })
      show()
      expect(seen.header?.file).toBe(file.data)
      expect(seen.details?.pageCount).toBe(12)
    })

    it('shows neither before the document loads', () => {
      loaded({ status: 'running' })
      show()
      expect(seen.header?.file).toBeNull()
      expect(seen.details?.pageCount).toBeNull()
    })

    it('cancels it', () => {
      loaded({ status: 'running' })
      show()
      call(seen.header?.onCancel)
      expect(cancel.mutate).toHaveBeenCalledTimes(1)
    })

    it('says it is canceling, while the request runs and after it was accepted', () => {
      loaded({ status: 'running' })
      show()
      expect(seen.header?.canceling).toBe(false)
      cancel.isPending = true
      show()
      expect(seen.header?.canceling).toBe(true)
      cancel.isPending = false
      cancel.isSuccess = true
      show()
      expect(seen.header?.canceling).toBe(true)
    })

    it('says why canceling failed', () => {
      loaded({ status: 'running' })
      Object.assign(cancel, { isError: true, error: new Error('offline') })
      show()
      expect(screen.getByText(EXTRACTION_COPY.cancelFailed)).toBeInTheDocument()
    })

    it('says nothing about canceling until it failed', () => {
      loaded({ status: 'running' })
      show()
      expect(screen.queryByText(EXTRACTION_COPY.cancelFailed)).not.toBeInTheDocument()
    })
  })

  describe('a finished extraction', () => {
    it('shows its text, under the name of the document', () => {
      loaded({ status: 'completed' })
      file.data = makeFile({ name: 'book.pdf' })
      show()
      expect(seen.text).toMatchObject({ extraction: extraction.data, documentName: 'book.pdf' })
      expect(seen.progress).toBeUndefined()
    })

    it('names the text after the extraction until the document loads', () => {
      loaded({ status: 'completed' })
      show()
      expect(seen.text?.documentName).toBe(EXTRACTION_COPY.fallbackTitle)
    })

    it('is not canceling, whatever the earlier request says', () => {
      loaded({ status: 'completed' })
      cancel.isSuccess = true
      show()
      expect(seen.header?.canceling).toBe(false)
    })

    it('says nothing of a failed cancel', () => {
      loaded({ status: 'completed' })
      Object.assign(cancel, { isError: true, error: new Error('offline') })
      show()
      expect(screen.queryByText(EXTRACTION_COPY.cancelFailed)).not.toBeInTheDocument()
    })

    it('shows no text for one that failed or was canceled', () => {
      loaded({ status: 'failed' })
      show()
      expect(seen.text).toBeUndefined()
      expect(seen.progress).toBeUndefined()
      expect(seen.failure).toBeDefined()
    })
  })

  describe('what is announced', () => {
    it.each([
      ['queued', EXTRACTION_COPY.waiting],
      ['running', EXTRACTION_COPY.reading],
      ['completed', EXTRACTION_COPY.ready],
    ] as const)('says it is %s', (status, text) => {
      loaded({ status })
      show()
      expect(screen.getByRole('status')).toHaveTextContent(text)
    })

    it.each(['failed', 'canceled'] as const)('says nothing when it is %s, the alert says it', (status) => {
      loaded({ status })
      show()
      expect(screen.getByRole('status')).toBeEmptyDOMElement()
    })
  })
})
