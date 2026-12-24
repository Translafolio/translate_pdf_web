import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import ExtractionProgress from '@/pages/tools/ocr/components/ExtractionProgress'
import { EXTRACTION_COPY } from '@/pages/tools/ocr/constants/ocrCopy'
import { makeExtraction } from '@support/factories'

describe('ExtractionProgress', () => {
  it('has a title, and says the page can be left', () => {
    render(<ExtractionProgress extraction={makeExtraction({ status: 'running' })} />)
    expect(screen.getByRole('heading', { name: EXTRACTION_COPY.progress })).toBeInTheDocument()
    expect(screen.getByText(EXTRACTION_COPY.leaveNote)).toBeInTheDocument()
  })

  it('shows how many pages are read, out of how many', () => {
    render(<ExtractionProgress extraction={makeExtraction({ status: 'running', completed_pages: 3, cached_pages: 1, total_pages: 8 })} />)
    const bar = screen.getByRole('progressbar', { name: EXTRACTION_COPY.reading })
    expect(bar).toHaveAttribute('aria-valuenow', '3')
    expect(bar).toHaveAttribute('aria-valuemax', '8')
  })

  it('says it is waiting, before it starts', () => {
    render(<ExtractionProgress extraction={makeExtraction({ status: 'queued', total_pages: null })} />)
    const bar = screen.getByRole('progressbar', { name: EXTRACTION_COPY.waiting })
    expect(bar).toHaveAttribute('aria-valuetext', 'pending')
    expect(screen.queryByRole('progressbar', { name: EXTRACTION_COPY.reading })).not.toBeInTheDocument()
  })

  it('says it is reading, once it runs, even before it knows the pages', () => {
    render(<ExtractionProgress extraction={makeExtraction({ status: 'running', total_pages: null })} />)
    expect(screen.getByRole('progressbar', { name: EXTRACTION_COPY.reading })).toHaveAttribute('aria-valuetext', 'running')
  })
})
