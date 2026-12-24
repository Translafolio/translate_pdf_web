import { screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { makeRun } from '@support/factories'
import { renderWithRouter } from '@support/renderWithRouter'
import { DOCUMENT_LABELS } from '@/shared/constants/documentLabels'
import { useDroppedPdf } from '@/shared/stores/useDroppedPdf'
import { useMoveToFolder } from '@/shared/stores/useMoveToFolder'
import RunFailureReason from '@/shared/components/documents/RunFailureReason'

let inView = false

let thumbnail: { data: string | undefined; isFetching: boolean } = { data: undefined, isFetching: false }

vi.mock('@/shared/hooks/useInView', () => ({ useInView: () => inView }))

vi.mock('@/shared/hooks/useThumbnail', () => ({ useThumbnail: () => thumbnail }))

const completed = makeRun({ status: 'completed' })

beforeEach(() => {
  inView = false
  thumbnail = { data: undefined, isFetching: false }
  useMoveToFolder.getState().close()
  useDroppedPdf.setState({ file: null })
})

describe('RunFailureReason', () => {
  it('says nothing for a run that did not fail', async () => {
    const { container } = await renderWithRouter(<RunFailureReason run={completed} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('says why, and links to the settings when the fix is there', async () => {
    await renderWithRouter(<RunFailureReason run={{ status: 'failed', error: 'translation_failed', error_cause: null }} />)
    expect(screen.getByRole('link', { name: DOCUMENT_LABELS.openModelSettings })).toHaveAttribute('href', '/models')
  })

  it('leaves the link out in a tight row, and for a failure settings cannot fix', async () => {
    const { rerender } = await renderWithRouter(<RunFailureReason compact run={{ status: 'failed', error: 'translation_failed', error_cause: null }} />)
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(screen.getByText(/Translating failed/)).toBeInTheDocument()
    rerender(<RunFailureReason run={{ status: 'failed', error: 'ocr_failed', error_cause: null }} />)
    await waitFor(() => expect(screen.getByText(/Reading the pages failed/)).toBeInTheDocument())
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })
})
