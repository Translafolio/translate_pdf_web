import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import FileRow from '@/pages/tools/components/FileRow'

describe('FileRow', () => {
  it('shows the name, with the full name as its title, and the size', () => {
    render(<FileRow name="report.pdf" meta="2.0 KB" />)
    expect(screen.getByText('report.pdf')).toHaveAttribute('title', 'report.pdf')
    expect(screen.getByText('2.0 KB')).toBeInTheDocument()
  })

  it('shows what can be done with the file', () => {
    render(
      <FileRow name="report.pdf" meta="2.0 KB">
        <button type="button">Remove</button>
      </FileRow>,
    )
    expect(screen.getByRole('button', { name: 'Remove' })).toBeInTheDocument()
  })

  it('shows a different icon for an archive', () => {
    const { container, rerender } = render(<FileRow name="a.pdf" meta="1 KB" />)
    const pdfIcon = container.querySelector('svg')?.getAttribute('class')
    rerender(<FileRow name="a.zip" meta="1 KB" archive />)
    expect(container.querySelector('svg')?.getAttribute('class')).not.toBe(pdfIcon)
  })
})
