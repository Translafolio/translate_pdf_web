import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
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

it('copies the failure title and explanation without the recovery button', async () => {
  const user = userEvent.setup()
  const write = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined)
  render(
    <InlineAlert tone="danger" title="Couldn’t load files" details={{ 'HTTP status': '503' }} action={<button>Retry</button>}>
      The server is busy.
    </InlineAlert>,
  )
  await user.click(screen.getByText('Advanced details'))
  await user.click(await screen.findByRole('button', { name: 'Copy details' }))
  expect(write).toHaveBeenCalledWith('Action: Couldn’t load files\nMessage: The server is busy.\nHTTP status: 503')
})
