import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import ToolCard from '@/pages/tools/components/ToolCard'

describe('ToolCard', () => {
  it('shows the tool with its icon, title, text and action', () => {
    render(<ToolCard icon={<svg data-testid="icon" />} title="OCR" text="Extract text." action={<a href="/tools/ocr">Open OCR</a>} />)
    expect(screen.getByRole('listitem')).toBeInTheDocument()
    expect(screen.getByTestId('icon')).toBeInTheDocument()
    expect(screen.getByText('OCR')).toBeInTheDocument()
    expect(screen.getByText('Extract text.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Open OCR' })).toBeInTheDocument()
  })
})
