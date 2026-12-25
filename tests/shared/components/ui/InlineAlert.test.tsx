import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import InlineAlert from '@/shared/components/ui/InlineAlert'

describe('InlineAlert', () => {
  it('announces errors at once and the rest politely', () => {
    const { rerender } = render(<InlineAlert tone="danger" title="Failed" action={<button>Retry</button>}>why</InlineAlert>)
    expect(screen.getByRole('alert')).toHaveTextContent('Failed')
    expect(screen.getByRole('alert')).toHaveTextContent('why')
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument()
    for (const tone of ['info', 'success', 'warning'] as const) {
      rerender(<InlineAlert tone={tone} title="Note" />)
      expect(screen.getByRole('status')).toHaveTextContent('Note')
    }
    rerender(<InlineAlert title="Default" className="x" />)
    expect(screen.getByRole('status')).toHaveTextContent('Default')
  })
})
