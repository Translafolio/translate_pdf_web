import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import PagePreview from '@/pages/tools/images-to-pdf/components/PagePreview'
import { IMAGES_COPY } from '@/pages/tools/images-to-pdf/constants/imagesCopy'
import type { ImageList } from '@/pages/tools/images-to-pdf/hooks/useImageList'
import type { ImageItem, PageSetup } from '@/pages/tools/images-to-pdf/models/imageItem'

const item = (name: string): ImageItem => ({ id: name, file: new File(['x'], name, { type: 'image/png' }), quarterTurns: 0 })
const a = item('a.png')
const b = item('b.png')
const setup: PageSetup = { size: 'a4', orientation: 'portrait', margin: 'small', name: '' }
const rotate = vi.fn()
const show = (list: Partial<ImageList>, changes: Partial<PageSetup> = {}) =>
  render(<PagePreview list={{ items: [a, b], selected: a, rotate, ...list } as ImageList} setup={{ ...setup, ...changes }} />)
const sheet = (container: HTMLElement) => container.querySelector('[style*="--sheet-aspect"]') as HTMLElement

beforeEach(() => {
  vi.clearAllMocks()
  URL.createObjectURL = vi.fn(() => 'blob:image')
  URL.revokeObjectURL = vi.fn()
})

describe('PagePreview', () => {
  it('shows the selected image on its page, and which page it is', () => {
    show({ selected: b })
    expect(screen.getByRole('img', { name: 'b.png' })).toBeInTheDocument()
    expect(screen.getByText(IMAGES_COPY.pageOf(2, 2))).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: IMAGES_COPY.page })).toBeInTheDocument()
  })

  it('rotates the selected image', async () => {
    show({})
    await userEvent.click(screen.getByRole('button', { name: IMAGES_COPY.rotateSelected }))
    expect(rotate).toHaveBeenCalledWith('a.png')
  })

  it('shows an empty page, without the bar, when no image is selected', () => {
    const { container } = show({ items: [], selected: null })
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(container.querySelector('svg')).not.toBeNull()
  })

  it.each([
    ['a4', 'portrait', 297 / 210],
    ['a4', 'landscape', 210 / 297],
    ['letter', 'portrait', 11 / 8.5],
    ['legal', 'landscape', 8.5 / 14],
  ] as const)('shapes a %s page in %s', (size, orientation, aspect) => {
    const { container } = show({}, { size, orientation })
    expect(Number(sheet(container).style.getPropertyValue('--sheet-aspect'))).toBeCloseTo(aspect)
  })

  it.each([
    ['none', '0cqw'],
    ['small', '5cqw'],
    ['large', '10cqw'],
  ] as const)('leaves a %s margin', (margin, expected) => {
    const { container } = show({}, { margin })
    expect(sheet(container).style.getPropertyValue('--sheet-margin')).toBe(expected)
  })
})
