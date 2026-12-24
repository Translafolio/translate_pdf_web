import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import StartProgress from '@/pages/tools/ocr/components/StartProgress'
import { OCR_COPY } from '@/pages/tools/ocr/constants/ocrCopy'

describe('StartProgress', () => {
  it('says a picture is being turned into a PDF, without a bar', () => {
    render(<StartProgress stage={{ name: 'converting' }} />)
    expect(screen.getByRole('status')).toHaveTextContent(OCR_COPY.converting)
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
  })

  it('says it is starting, without a bar', () => {
    render(<StartProgress stage={{ name: 'starting' }} />)
    expect(screen.getByRole('status')).toHaveTextContent(OCR_COPY.starting)
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    expect(screen.queryByText(/%/)).not.toBeInTheDocument()
  })

  it('shows how much is uploaded, rounded, in a bar', () => {
    render(<StartProgress stage={{ name: 'uploading', share: 0.256 }} />)
    expect(screen.getByRole('status')).toHaveTextContent(OCR_COPY.uploading)
    expect(screen.getByText('26%')).toBeInTheDocument()
    const bar = screen.getByRole('progressbar', { name: OCR_COPY.uploading })
    expect(bar).toHaveAttribute('aria-valuenow', '26')
    expect(bar.firstElementChild).toHaveStyle({ width: '26%' })
  })

  it('shows an upload that has not begun', () => {
    render(<StartProgress stage={{ name: 'uploading', share: 0 }} />)
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0')
  })
})
