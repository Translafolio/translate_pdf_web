import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ImagePreview from '@/pages/tools/images-to-pdf/components/ImagePreview'
import type { ImageItem } from '@/pages/tools/images-to-pdf/models/imageItem'

const item = (quarterTurns = 0): ImageItem => ({ id: 'id-1', file: new File(['x'], 'a.png', { type: 'image/png' }), quarterTurns })

beforeEach(() => {
  URL.createObjectURL = vi.fn(() => 'blob:image')
  URL.revokeObjectURL = vi.fn()
})

describe('ImagePreview', () => {
  it('shows the file', () => {
    const image = item()
    render(<ImagePreview item={image} alt="a.png" />)
    expect(URL.createObjectURL).toHaveBeenCalledWith(image.file)
    expect(screen.getByRole('img', { name: 'a.png' })).toHaveAttribute('src', 'blob:image')
  })

  it('has no name as a thumbnail next to its file name', () => {
    render(<ImagePreview item={item()} alt="" />)
    expect(screen.getByRole('presentation')).toBeInTheDocument()
  })

  it('turns the image like its page will be', () => {
    render(<ImagePreview item={item(1)} alt="a.png" />)
    expect(screen.getByRole('img')).toHaveStyle({ rotate: '90deg' })
    expect(screen.getByRole('img')).toHaveAttribute('data-sideways', 'true')
  })

  it('does not mark an image that is upside down or upright as sideways', () => {
    const { rerender } = render(<ImagePreview item={item(2)} alt="a.png" />)
    expect(screen.getByRole('img')).toHaveStyle({ rotate: '180deg' })
    expect(screen.getByRole('img')).not.toHaveAttribute('data-sideways')
    rerender(<ImagePreview item={item(0)} alt="a.png" />)
    expect(screen.getByRole('img')).not.toHaveAttribute('data-sideways')
  })

  it('frees the object URL when it goes away', () => {
    const { unmount } = render(<ImagePreview item={item()} alt="a.png" />)
    expect(URL.revokeObjectURL).not.toHaveBeenCalled()
    unmount()
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:image')
  })
})
