import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Panel from '@/shared/components/ui/Panel'

describe('Panel', () => {
  it('names a panel by its title, with an addon and actions', () => {
    render(
      <Panel title="Recent" titleAddon={<span>3</span>} actions={<button>All</button>} className="x">
        body
      </Panel>,
    )
    const region = screen.getByRole('region', { name: /Recent/ })
    expect(within(region).getByRole('button', { name: 'All' })).toBeInTheDocument()
    expect(region).toHaveTextContent('3')
    expect(region).toHaveTextContent('body')
  })

  it('leaves out the panel addon and actions when there are none', () => {
    render(<Panel title="Plain">body</Panel>)
    expect(screen.getByRole('region', { name: 'Plain' })).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
