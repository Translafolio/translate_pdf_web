import { describe, expect, it } from 'vitest'
import { EXTRACTION_STATUS_LABELS } from '@/pages/tools/ocr/constants/ocrCopy'
import { extractionStatus } from '@/pages/tools/ocr/utils/extractionStatus'
import { makeExtraction } from '@support/factories'

describe('extractionStatus', () => {
  it.each([
    ['queued', 'warning'],
    ['completed', 'success'],
    ['failed', 'danger'],
    ['canceled', 'neutral'],
  ] as const)('shows %s with no progress', (status, tone) => {
    expect(extractionStatus(makeExtraction({ status }))).toEqual({ label: EXTRACTION_STATUS_LABELS[status], tone, progress: null })
  })

  it('shows the share of the pages that is read while it runs', () => {
    expect(extractionStatus(makeExtraction({ status: 'running', completed_pages: 2, total_pages: 8 }))).toEqual({ label: 'Reading 25%', tone: 'info', progress: 0.25 })
  })

  it('shows none read while the page count is unknown', () => {
    expect(extractionStatus(makeExtraction({ status: 'running', total_pages: null }))).toMatchObject({ label: 'Reading 0%', progress: 0 })
  })

  it('never goes past all of it', () => {
    expect(extractionStatus(makeExtraction({ status: 'running', total_pages: 2, completed_pages: 5 }))).toMatchObject({ label: 'Reading 100%', progress: 1 })
  })
})
