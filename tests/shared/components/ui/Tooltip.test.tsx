import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import Tooltip, { TooltipProvider } from '@/shared/components/ui/Tooltip'

describe('Tooltip', () => {
  it('shows a tooltip on focus', async () => {
    render(
      <TooltipProvider>
        <Tooltip content="Helpful" side="right">
          <button>Target</button>
        </Tooltip>
        <Tooltip content="Other">
          <button>Second</button>
        </Tooltip>
      </TooltipProvider>,
    )
    await userEvent.tab()
    expect((await screen.findAllByText('Helpful')).length).toBeGreaterThan(0)
  })
})
