import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { DOCUMENTS_COPY } from '@/pages/documents/constants/documentsCopy'
import DocumentsToolbar from '@/pages/documents/components/DocumentsToolbar'

describe('DocumentsToolbar', () => {
  it('filters by status, keeping the rest of the search', async () => {
    const onChange = vi.fn()
    render(<DocumentsToolbar search={{ q: 'alp', folder: 'f1' }} countLabel={null} onChange={onChange} />)
    expect(screen.getByRole('radio', { name: DOCUMENTS_COPY.all })).toBeChecked()
    await userEvent.click(screen.getByRole('radio', { name: DOCUMENTS_COPY.failed }))
    expect(onChange).toHaveBeenCalledWith({ q: 'alp', folder: 'f1', status: 'failed' })
  })

  it('shows every status again when "all" is chosen', async () => {
    const onChange = vi.fn()
    render(<DocumentsToolbar search={{ status: 'failed' }} countLabel={null} onChange={onChange} />)
    expect(screen.getByRole('radio', { name: DOCUMENTS_COPY.failed })).toBeChecked()
    await userEvent.click(screen.getByRole('radio', { name: DOCUMENTS_COPY.all }))
    expect(onChange).toHaveBeenCalledWith({ status: undefined })
  })

  it('shows the active search and clears it', async () => {
    const onChange = vi.fn()
    render(<DocumentsToolbar search={{ q: 'alp', status: 'failed' }} countLabel={null} onChange={onChange} />)
    expect(screen.getByText(DOCUMENTS_COPY.resultsFor('alp'))).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: DOCUMENTS_COPY.clearSearch }))
    expect(onChange).toHaveBeenCalledWith({ q: undefined, status: 'failed' })
  })

  it('has no search to clear without one', () => {
    render(<DocumentsToolbar search={{}} countLabel={null} onChange={vi.fn()} />)
    expect(screen.queryByRole('button', { name: DOCUMENTS_COPY.clearSearch })).not.toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('shows how many documents there are', () => {
    render(<DocumentsToolbar search={{}} countLabel="2 documents" onChange={vi.fn()} />)
    expect(screen.getByRole('status')).toHaveTextContent('2 documents')
  })
})
