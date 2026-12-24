import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { TOOL_RUN_COPY } from '@/pages/tools/constants/toolRunCopy'
import ImageListPanel from '@/pages/tools/images-to-pdf/components/ImageListPanel'
import { IMAGES_COPY } from '@/pages/tools/images-to-pdf/constants/imagesCopy'
import type { ImageList } from '@/pages/tools/images-to-pdf/hooks/useImageList'
import type { ImageItem } from '@/pages/tools/images-to-pdf/models/imageItem'

const item = (name: string, quarterTurns = 0): ImageItem => ({ id: name, file: new File(['x'], name, { type: 'image/png' }), quarterTurns })
const a = item('a.png')
const b = item('b.png')

const list = { add: vi.fn(), remove: vi.fn(), move: vi.fn(), rotate: vi.fn(), select: vi.fn() }
const show = (changes: Partial<ImageList> = {}) =>
  render(<ImageListPanel list={{ items: [a, b], selected: a, problem: null, ...list, ...changes } as ImageList} />)

beforeEach(() => {
  vi.clearAllMocks()
  URL.createObjectURL = vi.fn(() => 'blob:image')
  URL.revokeObjectURL = vi.fn()
})

describe('ImageListPanel', () => {
  it('lists the images in order, with a thumbnail each', () => {
    const { container } = show()
    expect(screen.getByRole('heading', { name: IMAGES_COPY.images })).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByRole('button', { name: IMAGES_COPY.select('a.png', 1) })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: IMAGES_COPY.select('b.png', 2) })).toBeInTheDocument()
    expect(container.querySelectorAll('img')).toHaveLength(2)
    expect(screen.queryByText(IMAGES_COPY.empty)).not.toBeInTheDocument()
  })

  it('marks the selected image', () => {
    show({ selected: b })
    expect(screen.getByRole('button', { name: IMAGES_COPY.select('b.png', 2) })).toHaveAttribute('aria-current', 'true')
    expect(screen.getByRole('button', { name: IMAGES_COPY.select('a.png', 1) })).not.toHaveAttribute('aria-current')
  })

  it('marks none when nothing is selected', () => {
    show({ selected: null })
    expect(screen.queryByRole('button', { current: true })).not.toBeInTheDocument()
  })

  it('says there are no images yet', () => {
    show({ items: [], selected: null })
    expect(screen.getByText(IMAGES_COPY.empty)).toBeInTheDocument()
    expect(screen.queryAllByRole('listitem')).toHaveLength(0)
  })

  it('offers the drop zone, which takes PNG, JPEG and WebP', () => {
    const { container } = show()
    expect(screen.getByText(IMAGES_COPY.dropTitle)).toBeInTheDocument()
    const input = container.querySelector('input[type="file"]') as HTMLInputElement
    expect(input).toHaveAttribute('accept', 'image/png,image/jpeg,image/webp')
    expect(input).toHaveAttribute('multiple')
  })

  it('hands over the files that are chosen', () => {
    const { container } = show()
    const file = new File(['x'], 'new.png', { type: 'image/png' })
    fireEvent.change(container.querySelector('input[type="file"]') as HTMLInputElement, { target: { files: [file] } })
    expect(list.add).toHaveBeenCalledWith([file])
  })

  it('shows what went wrong with the files', () => {
    show({ problem: IMAGES_COPY.notImage })
    expect(screen.getByText(IMAGES_COPY.notImage)).toBeInTheDocument()
  })

  it('shows no problem when there is none', () => {
    show()
    expect(screen.queryByText(IMAGES_COPY.notImage)).not.toBeInTheDocument()
  })

  it('selects an image', async () => {
    show()
    await userEvent.click(screen.getByRole('button', { name: IMAGES_COPY.select('b.png', 2) }))
    expect(list.select).toHaveBeenCalledWith('b.png')
  })

  it('moves an image down and up', async () => {
    show()
    await userEvent.click(screen.getByRole('button', { name: TOOL_RUN_COPY.moveDown('a.png') }))
    expect(list.move).toHaveBeenCalledWith('a.png', 1)
    await userEvent.click(screen.getByRole('button', { name: TOOL_RUN_COPY.moveUp('b.png') }))
    expect(list.move).toHaveBeenCalledWith('b.png', -1)
  })

  it('does not move an image past the ends', async () => {
    show()
    await userEvent.click(screen.getByRole('button', { name: TOOL_RUN_COPY.moveUp('a.png') }))
    await userEvent.click(screen.getByRole('button', { name: TOOL_RUN_COPY.moveDown('b.png') }))
    expect(list.move).not.toHaveBeenCalled()
  })

  it('rotates an image', async () => {
    show()
    await userEvent.click(screen.getByRole('button', { name: IMAGES_COPY.rotate('b.png') }))
    expect(list.rotate).toHaveBeenCalledWith('b.png')
  })

  it('removes an image', async () => {
    show()
    await userEvent.click(screen.getByRole('button', { name: TOOL_RUN_COPY.remove('a.png') }))
    expect(list.remove).toHaveBeenCalledWith('a.png')
  })
})
