import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import EmptyState from '@/shared/components/ui/EmptyState'

describe('EmptyState', () => {
  it('explains an empty list, with a next step when there is one', () => {
    const { rerender } = render(<EmptyState icon={<i />} title="Nothing" description="Add one" action={<button>Add</button>} />)
    expect(screen.getByRole('heading', { name: 'Nothing' })).toBeInTheDocument()
    expect(screen.getByText('Add one')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument()
    rerender(<EmptyState icon={<i />} title="Nothing" />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.queryByText('Add one')).not.toBeInTheDocument()
  })
})
