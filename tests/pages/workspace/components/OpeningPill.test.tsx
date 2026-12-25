import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import OpeningPill from '@/pages/workspace/components/OpeningPill'
import { WORKSPACE_COPY } from '@/pages/workspace/constants/workspaceCopy'

describe('OpeningPill', () => {
  it('says the PDF is opening', () => {
    render(<OpeningPill download={{ loaded: 0, total: null }} />)
    expect(screen.getByText(WORKSPACE_COPY.opening)).toBeInTheDocument()
  })

  it('shows how much has arrived, as a ring and in bytes', () => {
    render(<OpeningPill download={{ loaded: 512, total: 2048 }} />)
    expect(screen.getByRole('progressbar', { name: WORKSPACE_COPY.openingProgress })).toHaveAttribute('aria-valuenow', '25')
    expect(screen.getByText(WORKSPACE_COPY.openingBytes('512 B', '2.0 KB'))).toBeInTheDocument()
  })

  it('shows neither while the size is not known', () => {
    render(<OpeningPill download={{ loaded: 512, total: null }} />)
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    expect(screen.queryByText(/ of /)).not.toBeInTheDocument()
  })
})
