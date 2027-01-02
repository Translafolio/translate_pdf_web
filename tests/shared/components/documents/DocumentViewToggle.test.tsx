import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { renderWithRouter } from '@support/renderWithRouter'
import DocumentViewToggle from '@/shared/components/documents/DocumentViewToggle'

describe('DocumentViewToggle', () => {
  it('shows the selected view and changes to mosaic', async () => {
    const onChange = vi.fn()
    await renderWithRouter(<DocumentViewToggle value="list" onChange={onChange} />)
    expect(screen.getByRole('radiogroup', { name: 'Document view' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('radio', { name: 'Mosaic' }))
    expect(onChange).toHaveBeenCalledWith('mosaic')
  })
})
