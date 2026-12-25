import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import SearchField from '@/shared/components/ui/SearchField'

describe('SearchField', () => {
  it('searches, with a shortcut hint when there is one', async () => {
    const onChange = vi.fn()
    const { rerender } = render(<SearchField label="Search documents" shortcut="⌘K" onChange={onChange} />)
    const input = screen.getByRole('searchbox', { name: 'Search documents' })
    expect(input).toHaveAttribute('aria-keyshortcuts', 'Control+K Meta+K')
    expect(screen.getByText('⌘K')).toBeInTheDocument()
    await userEvent.type(input, 'a')
    expect(onChange).toHaveBeenCalled()
    rerender(<SearchField label="Search documents" id="s" className="x" />)
    expect(screen.getByRole('searchbox')).not.toHaveAttribute('aria-keyshortcuts')
    expect(screen.getByRole('searchbox')).toHaveAttribute('id', 's')
  })
})
