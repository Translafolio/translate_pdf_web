import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import ToolProgress from '@/pages/tools/components/ToolProgress'
import { TOOL_RUN_COPY } from '@/pages/tools/constants/toolRunCopy'

const bar = () => screen.getByRole('progressbar', { name: TOOL_RUN_COPY.progress })

describe('ToolProgress', () => {
  it('shows how far the upload is', () => {
    render(<ToolProgress upload={{ loaded: 1, total: 3 }} />)
    expect(screen.getByRole('status')).toHaveTextContent(TOOL_RUN_COPY.uploading)
    expect(screen.getByText('33%')).toBeInTheDocument()
    expect(bar()).toHaveAttribute('aria-valuenow', '33')
  })

  it('says the server is working once the upload is complete', () => {
    render(<ToolProgress upload={{ loaded: 3, total: 3 }} />)
    expect(screen.getByRole('status')).toHaveTextContent(TOOL_RUN_COPY.working)
    expect(screen.queryByText(/%/)).not.toBeInTheDocument()
    expect(bar()).not.toHaveAttribute('aria-valuenow')
  })

  it('says the server is working before the upload reports anything', () => {
    render(<ToolProgress upload={null} />)
    expect(screen.getByRole('status')).toHaveTextContent(TOOL_RUN_COPY.working)
    expect(bar()).not.toHaveAttribute('aria-valuenow')
  })
})
