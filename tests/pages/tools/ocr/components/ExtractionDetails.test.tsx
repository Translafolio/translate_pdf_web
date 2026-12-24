import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import ExtractionDetails from '@/pages/tools/ocr/components/ExtractionDetails'
import { EXTRACTION_COPY } from '@/pages/tools/ocr/constants/ocrCopy'
import type { TextExtraction } from '@/shared/models/api'
import { optionLabels } from '@/shared/utils/runs/optionLabels'
import { makeExtraction } from '@support/factories'
import { mockGet } from '@support/mockApi'
import { renderPage } from '@support/renderPage'

const done = (changes: Partial<TextExtraction> = {}) => makeExtraction({ status: 'completed', started_at: '2026-06-01T10:01:00Z', finished_at: '2026-06-01T10:06:00Z', ...changes })
const show = (extraction: TextExtraction, pageCount: number | null = 12, languages: { code: string; name: string }[] = [{ code: 'ja-JP', name: 'Japanese' }]) => {
  mockGet({ '/languages': languages })
  return renderPage(<ExtractionDetails extraction={extraction} pageCount={pageCount} />, { path: '/tools/ocr/ext-1' })
}
const optionsOf = (changes: Partial<TextExtraction['options']>) => ({ ...makeExtraction().options, ...changes })

describe('ExtractionDetails', () => {
  it('has a title', async () => {
    await show(done())
    expect(screen.getByRole('heading', { name: EXTRACTION_COPY.details })).toBeInTheDocument()
  })

  it('names the language, once the languages are loaded', async () => {
    await show(done())
    expect(await screen.findByText('Japanese')).toBeInTheDocument()
  })

  it('falls back to the language code', async () => {
    await show(done({ options: optionsOf({ language: 'xx' }) }), 12, [])
    expect(await screen.findByText('xx')).toBeInTheDocument()
  })

  it('lists the pages that were chosen', async () => {
    await show(done({ options: optionsOf({ pages: [1, 2, 3, 7] }) }))
    expect(screen.getByText('1–3, 7')).toBeInTheDocument()
  })

  it('says all the pages of the document when none were chosen', async () => {
    const { unmount } = await show(done({ options: optionsOf({ pages: null }) }), 12)
    expect(screen.getByText(EXTRACTION_COPY.allPages(12))).toBeInTheDocument()
    unmount()
    await show(done({ options: optionsOf({ pages: [] }) }), 12)
    expect(screen.getByText(EXTRACTION_COPY.allPages(12))).toBeInTheDocument()
  })

  it('says only "All" for one page, or while the page count is unknown', async () => {
    const { unmount } = await show(done({ options: optionsOf({ pages: null }) }), 1)
    expect(screen.getByText('All')).toBeInTheDocument()
    unmount()
    await show(done({ options: optionsOf({ pages: null }) }), null)
    expect(screen.getByText('All')).toBeInTheDocument()
  })

  it('says how many pages came from the cache', async () => {
    await show(done({ cached_pages: 2 }))
    expect(screen.getByText(EXTRACTION_COPY.cachedOf(2))).toBeInTheDocument()
  })

  it('says none came from the cache', async () => {
    await show(done({ cached_pages: 0 }))
    expect(screen.getByText(EXTRACTION_COPY.cachedOf(0))).toBeInTheDocument()
  })

  it('names the engine, the type and the quality', async () => {
    const options = optionsOf({ ocr_engine: 'llm_ocr', document_type: 'manga', ocr_quality: 'high' })
    await show(done({ options }))
    const labels = optionLabels(options)
    for (const [term, label] of [[EXTRACTION_COPY.engine, labels.ocrEngine], [EXTRACTION_COPY.documentType, labels.documentType], [EXTRACTION_COPY.quality, labels.ocrQuality]]) {
      expect(screen.getByText(term as string).nextElementSibling).toHaveTextContent(label as string)
    }
  })

  it('names the model, when there is one', async () => {
    await show(done({ model: 'gpt-x' }))
    expect(screen.getByText(EXTRACTION_COPY.model)).toBeInTheDocument()
    expect(screen.getByText('gpt-x')).toBeInTheDocument()
  })

  it('has no model otherwise', async () => {
    await show(done({ model: null }))
    expect(screen.queryByText(EXTRACTION_COPY.model)).not.toBeInTheDocument()
  })

  it('says earlier results were not reused, or were where possible', async () => {
    const { unmount } = await show(done({ options: optionsOf({ no_cache: true }) }))
    expect(screen.getByText(EXTRACTION_COPY.cacheOff)).toBeInTheDocument()
    unmount()
    await show(done({ options: optionsOf({ no_cache: false }) }))
    expect(screen.getByText(EXTRACTION_COPY.cacheAllowed)).toBeInTheDocument()
  })

  it('says when it was requested, with the exact time', async () => {
    await show(done({ created_at: '2026-06-01T10:00:00Z' }))
    const time = screen.getByText(EXTRACTION_COPY.started).nextElementSibling?.querySelector('time')
    expect(time).toHaveAttribute('datetime', '2026-06-01T10:00:00Z')
    expect(time).toHaveAttribute('title')
  })

  it('says how long it took', async () => {
    await show(done())
    expect(screen.getByText(EXTRACTION_COPY.took)).toBeInTheDocument()
    expect(screen.getByText('5 min')).toBeInTheDocument()
  })

  it('does not say how long it took without both times', async () => {
    const { unmount } = await show(done({ finished_at: null }))
    expect(screen.queryByText(EXTRACTION_COPY.took)).not.toBeInTheDocument()
    unmount()
    await show(done({ started_at: null }))
    expect(screen.queryByText(EXTRACTION_COPY.took)).not.toBeInTheDocument()
  })

  it('offers other settings for a finished text', async () => {
    await show(done({ file_id: 'file-1' }))
    expect(screen.getByRole('link', { name: EXTRACTION_COPY.otherSettings })).toHaveAttribute('href', '/tools/ocr?file=file-1')
  })

  it('offers none for one that is not finished', async () => {
    await show(makeExtraction({ status: 'running' }))
    expect(screen.queryByRole('link', { name: EXTRACTION_COPY.otherSettings })).not.toBeInTheDocument()
  })
})
