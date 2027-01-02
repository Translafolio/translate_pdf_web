import { render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import PageCanvas, { type PageCanvasProps } from '@/pages/workspace/components/PageCanvas'
import { WORKSPACE_COPY } from '@/pages/workspace/constants/workspaceCopy'

type Slot = { document: unknown; pageNumber: number | null; width: number; aspect: number | null; label: string; preview?: string | null; pill: number }
const { seen, canvas } = vi.hoisted(() => ({ seen: { slots: [] as unknown[], pill: null as unknown, visible: [] as unknown[][] }, canvas: { width: 1000 } }))
vi.mock('@/shared/hooks/useElementWidth', () => ({ useElementWidth: () => canvas.width }))
vi.mock('@/pages/workspace/hooks/useVisiblePage', () => ({
  useVisiblePage: (...args: unknown[]) => {
    seen.visible.push(args)
  },
}))
vi.mock('@/pages/workspace/components/PageSlot', () => ({
  default: (props: unknown) => {
    seen.slots.push(props)
    return null
  },
}))
vi.mock('@/pages/workspace/components/OpeningPill', () => ({
  default: (props: unknown) => {
    seen.pill = props
    return 'opening-pill'
  },
}))

const original = { name: 'original' } as never
const translated = { name: 'translated' } as never
const slots = () => seen.slots as Slot[]
const show = (changes: Partial<PageCanvasProps> = {}) => {
  const props: PageCanvasProps = {
    scrollRef: createRef<HTMLDivElement>(),
    view: 'original',
    pages: [1, 2, 3],
    original,
    translated,
    translatedPage: new Map([[1, 1], [2, 2]]),
    aspect: 1.4,
    preview: 'blob:p1',
    download: null,
    zoom: 100,
    page: 2,
    onPageInView: vi.fn(),
    onRestore: vi.fn(),
    ...changes,
  }
  const view = render(<PageCanvas {...props} />)
  return { props, ...view }
}

beforeEach(() => {
  seen.slots = []
  seen.pill = null
  seen.visible = []
  canvas.width = 1000
})

describe('PageCanvas', () => {
  it('is a region of the pages, which the keyboard can reach and scroll', () => {
    const { props } = show()
    const region = screen.getByRole('region', { name: WORKSPACE_COPY.pages })
    expect(region).toHaveAttribute('tabindex', '0')
    expect(props.scrollRef.current).toBe(region)
  })

  it('has a row for each page, marked with its number', () => {
    show({ pages: [2, 5] })
    const rows = [...document.querySelectorAll('[data-page]')]
    expect(rows.map((row) => row.getAttribute('data-page'))).toEqual(['2', '5'])
  })

  it('watches which page is in view, among these pages', () => {
    const { props } = show({ pages: [2, 5] })
    expect(seen.visible.at(-1)).toEqual([props.scrollRef, '2,5', props.onPageInView])
  })

  describe('the original view', () => {
    it('shows the original page of each row, and only that', () => {
      show({ view: 'original' })
      expect(slots()).toHaveLength(3)
      expect(slots().map((slot) => slot.label)).toEqual([1, 2, 3].map(WORKSPACE_COPY.originalPage))
      expect(slots().every((slot) => slot.document === original)).toBe(true)
    })

    it('numbers each page, and pills it by its number', () => {
      show({ pages: [2, 5] })
      expect(slots().map((slot) => [slot.pageNumber, slot.pill])).toEqual([[2, 2], [5, 5]])
    })

    it('gives only the first page the picture to show until it is drawn', () => {
      show({ preview: 'blob:p1' })
      expect(slots().map((slot) => slot.preview)).toEqual(['blob:p1', null, null])
    })

    it('gives no picture when there is none, or page 1 is hidden', () => {
      show({ preview: null })
      expect(slots().map((slot) => slot.preview)).toEqual([null, null, null])
    })
  })

  describe('the translated view', () => {
    it('shows the translated page of each row, only that, by its number in the translation', () => {
      show({ view: 'translated', translatedPage: new Map([[1, 1], [2, 2], [3, 3]]) })
      expect(slots().map((slot) => slot.label)).toEqual([1, 2, 3].map(WORKSPACE_COPY.translatedPage))
      expect(slots().map((slot) => slot.document)).toEqual([translated, translated, translated])
    })

    it('numbers a translation of some pages from 1', () => {
      show({ view: 'translated', pages: [2, 5], translatedPage: new Map([[2, 1], [5, 2]]) })
      expect(slots().map((slot) => [slot.pageNumber, slot.pill])).toEqual([[1, 2], [2, 5]])
    })

    it('has no page where the run skipped it', () => {
      show({ view: 'translated', translatedPage: new Map([[1, 1]]) })
      expect(slots().map((slot) => slot.pageNumber)).toEqual([1, null, null])
    })

    it('gives no picture, which is the original’s', () => {
      show({ view: 'translated' })
      expect(slots().every((slot) => slot.preview === undefined)).toBe(true)
    })
  })

  describe('the split view', () => {
    it('shows the original and the translation of each page in the same row', () => {
      show({ view: 'split', pages: [1, 2] })
      expect(slots().map((slot) => slot.label)).toEqual([WORKSPACE_COPY.originalPage(1), WORKSPACE_COPY.translatedPage(1), WORKSPACE_COPY.originalPage(2), WORKSPACE_COPY.translatedPage(2)])
      const rows = [...document.querySelectorAll('[data-page]')]
      expect(rows).toHaveLength(2)
    })
  })

  describe('the width of the sheets', () => {
    it('fits one sheet to the canvas, up to a readable maximum', () => {
      show({ view: 'original' })
      expect(slots()[0]?.width).toBe(820)
      canvas.width = 600
      seen.slots = []
      show({ view: 'original' })
      expect(slots()[0]?.width).toBe(600)
    })

    it('shares the canvas between the two sheets of the split view', () => {
      show({ view: 'split' })
      expect(slots()[0]?.width).toBe(492)
    })

    it('scales with the zoom', () => {
      canvas.width = 600
      show({ zoom: 50 })
      expect(slots()[0]?.width).toBe(300)
    })

    it('passes the aspect on', () => {
      show({ aspect: 1.4 })
      expect(slots().every((slot) => slot.aspect === 1.4)).toBe(true)
    })
  })

  describe('opening', () => {
    it('shows how much of the PDF has arrived', () => {
      const download = { loaded: 1, total: 2 }
      show({ download })
      expect(screen.getByText(/opening-pill/)).toBeInTheDocument()
      expect(seen.pill).toEqual({ download })
    })

    it('shows nothing when nothing is arriving', () => {
      show({ download: null })
      expect(screen.queryByText(/opening-pill/)).not.toBeInTheDocument()
    })
  })

  describe('keeping the current page in view', () => {
    it('opens at the current page', () => {
      const { props } = show({ page: 2 })
      expect(props.onRestore).toHaveBeenCalledTimes(1)
      expect(props.onRestore).toHaveBeenCalledWith(2)
    })

    it('restores it when the zoom, the view, the aspect or the pages change', () => {
      const { props, rerender } = show({ page: 2 })
      const again = (changes: Partial<PageCanvasProps>) => rerender(<PageCanvas {...props} {...changes} />)
      again({ zoom: 150 })
      expect(props.onRestore).toHaveBeenCalledTimes(2)
      again({ zoom: 150, view: 'split' })
      expect(props.onRestore).toHaveBeenCalledTimes(3)
      again({ zoom: 150, view: 'split', aspect: 1.5 })
      expect(props.onRestore).toHaveBeenCalledTimes(4)
      again({ zoom: 150, view: 'split', aspect: 1.5, pages: [1, 2] })
      expect(props.onRestore).toHaveBeenCalledTimes(5)
    })

    it('restores it when the canvas is measured or resized', () => {
      canvas.width = 0
      const { props, rerender } = show()
      canvas.width = 1000
      rerender(<PageCanvas {...props} />)
      expect(props.onRestore).toHaveBeenCalledTimes(2)
    })

    it('does not restore it when only the page changes, as the user is scrolling', () => {
      const { props, rerender } = show({ page: 2 })
      rerender(<PageCanvas {...props} page={3} />)
      expect(props.onRestore).toHaveBeenCalledTimes(1)
    })

    it('restores the latest page', () => {
      const { props, rerender } = show({ page: 2 })
      rerender(<PageCanvas {...props} page={3} zoom={150} />)
      expect(props.onRestore).toHaveBeenLastCalledWith(3)
    })
  })
})

it('draws the editing overlay only on the translated sheet', () => {
  const overlay = vi.fn()
  const passageOverlay = vi.fn().mockReturnValue(overlay)
  show({ view: 'split', pages: [4], translatedPage: new Map([[4, 1]]), passageOverlay })
  expect(passageOverlay).toHaveBeenCalledExactlyOnceWith(4)
  expect(slots()[0]).not.toHaveProperty('overlay')
  expect(slots()[1]).toHaveProperty('overlay', overlay)
})
