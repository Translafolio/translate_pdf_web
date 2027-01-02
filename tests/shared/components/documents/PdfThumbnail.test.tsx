import { fireEvent, render } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { makeFile } from '@support/factories'
import { useDroppedPdf } from '@/shared/stores/useDroppedPdf'
import { useMoveToFolder } from '@/shared/stores/useMoveToFolder'
import PdfThumbnail from '@/shared/components/documents/PdfThumbnail'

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

describe('PdfThumbnail', () => {
  it('shows a file icon until the picture arrives, then the picture', () => {
    const { container, rerender } = render(<PdfThumbnail file={makeFile()} className="x" />)
    expect(container.querySelector('img')).not.toBeInTheDocument()
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true')
    inView = true
    thumbnail = { data: 'data:image/png;base64,x', isFetching: false }
    rerender(<PdfThumbnail file={makeFile()} />)
    expect(container.querySelector('img')).toHaveAttribute('src', 'data:image/png;base64,x')
    expect(container.querySelector('img')).toHaveAttribute('draggable', 'false')
  })

  it('falls back to the file icon if a thumbnail cannot be decoded', () => {
    thumbnail = { data: 'data:image/png;base64,invalid', isFetching: false }
    const { container } = render(<PdfThumbnail file={makeFile()} />)
    fireEvent.error(container.querySelector('img')!)
    expect(container.querySelector('img')).toBeNull()
    expect(container.querySelector('svg')).toBeInTheDocument()
  })

  it('shows a placeholder while the picture is fetched', () => {
    thumbnail = { data: undefined, isFetching: true }
    const { container } = render(<PdfThumbnail file={makeFile()} />)
    expect(container.querySelector('span[style]')).toBeInTheDocument()
  })
})
