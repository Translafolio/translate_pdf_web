import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import StatusBar from '@/pages/workspace/components/StatusBar'
import { WORKSPACE_COPY } from '@/pages/workspace/constants/workspaceCopy'
import type { Run } from '@/shared/models/api'
import { documentStatus } from '@/shared/utils/runs/documentStatus'
import { completedRun, runningRun, step } from '@support/factories'

const show = (latest: Run | null) => render(<StatusBar page={2} pageCount={40} zoom={150} latest={latest} />)

describe('StatusBar', () => {
  it('says the page, how many there are and the zoom', () => {
    show(null)
    expect(screen.getByText(WORKSPACE_COPY.status(2, 40, 150))).toBeInTheDocument()
  })

  it('says how far a run that is under way has got', () => {
    const run = runningRun({ steps: [step({ name: 'ocr', status: 'completed', completed_pages: 4, total_pages: 4 }), step({ name: 'translation', status: 'running', completed_pages: 2, total_pages: 4 }), step({ name: 'rendering' })] })
    show(run)
    expect(screen.getByRole('status')).toHaveTextContent(documentStatus(run).label)
  })

  it('says nothing more when there is no run, or it is done', () => {
    const { unmount } = show(null)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    unmount()
    show(completedRun())
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})
