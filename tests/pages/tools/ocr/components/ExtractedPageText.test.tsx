import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import ExtractedPageText from '@/pages/tools/ocr/components/ExtractedPageText'
import { EXTRACTION_COPY } from '@/pages/tools/ocr/constants/ocrCopy'

const show = (page: { page: number; text: string }, copied = false) => {
  const onCopy = vi.fn()
  render(<ExtractedPageText page={page} copied={copied} onCopy={onCopy} />)
  return onCopy
}

describe('ExtractedPageText', () => {
  it('shows the text under the number of its page', () => {
    show({ page: 3, text: 'Hello' })
    expect(screen.getByRole('region', { name: EXTRACTION_COPY.page(3) })).toBeInTheDocument()
    expect(screen.getByText('Hello')).toHaveAttribute('dir', 'auto')
  })

  it('copies it, naming the page for assistive technology', async () => {
    const onCopy = show({ page: 3, text: 'Hello' })
    await userEvent.click(screen.getByRole('button', { name: EXTRACTION_COPY.copyPageLabel(3) }))
    expect(onCopy).toHaveBeenCalledTimes(1)
    expect(screen.getByText(EXTRACTION_COPY.copyPage)).toBeInTheDocument()
  })

  it('says it was copied', () => {
    show({ page: 3, text: 'Hello' }, true)
    expect(screen.getByText(EXTRACTION_COPY.copied)).toBeInTheDocument()
    expect(screen.queryByText(EXTRACTION_COPY.copyPage)).not.toBeInTheDocument()
  })

  it('says a page has no text, with nothing to copy', () => {
    show({ page: 4, text: '' })
    expect(screen.getByText(EXTRACTION_COPY.emptyPage)).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
