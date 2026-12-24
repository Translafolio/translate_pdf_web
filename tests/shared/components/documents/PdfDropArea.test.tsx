import { fireEvent, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithRouter } from '@support/renderWithRouter'
import { DOCUMENT_LABELS } from '@/shared/constants/documentLabels'
import { useDroppedPdf } from '@/shared/stores/useDroppedPdf'
import { useMoveToFolder } from '@/shared/stores/useMoveToFolder'
import PdfDropArea from '@/shared/components/documents/PdfDropArea'

let inView = false

let thumbnail: { data: string | undefined; isFetching: boolean } = { data: undefined, isFetching: false }

vi.mock('@/shared/hooks/useInView', () => ({ useInView: () => inView }))

vi.mock('@/shared/hooks/useThumbnail', () => ({ useThumbnail: () => thumbnail }))

beforeEach(() => {
  inView = false
  thumbnail = { data: undefined, isFetching: false }
  useMoveToFolder.getState().close()
  useDroppedPdf.setState({ file: null })
})

describe('PdfDropArea', () => {
  const drag = (types: string[], files: File[] = []) => ({ dataTransfer: { types, files } })

  it('shows the overlay while a file is dragged over, and opens the translate page on a drop', async () => {
    const { container, router } = await renderWithRouter(<PdfDropArea><p>page</p></PdfDropArea>)
    const area = container.firstElementChild as HTMLElement
    expect(area).toHaveTextContent('page')
    expect(screen.queryByText(DOCUMENT_LABELS.dropTitle)).not.toBeInTheDocument()
    fireEvent.dragEnter(area, drag(['Files']))
    expect(screen.getByText(DOCUMENT_LABELS.dropTitle)).toBeInTheDocument()
    const file = new File(['x'], 'a.pdf', { type: 'application/pdf' })
    fireEvent.drop(area, drag(['Files'], [file]))
    expect(screen.queryByText(DOCUMENT_LABELS.dropTitle)).not.toBeInTheDocument()
    expect(useDroppedPdf.getState().file).toBe(file)
    await waitFor(() => expect(router.state.location.pathname).toBe('/translate'))
  })
})
