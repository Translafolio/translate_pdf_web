import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ThumbnailRail, { type ThumbnailRailProps } from '@/pages/workspace/components/ThumbnailRail'
import { WORKSPACE_COPY } from '@/pages/workspace/constants/workspaceCopy'

const { seen } = vi.hoisted(() => ({ seen: { pages: [] as Array<Record<string, unknown>> } }))
vi.mock('@/shared/components/pdf/PdfPage', () => ({
  default: (props: Record<string, unknown>) => {
    seen.pages.push(props)
    return `pdf-page-${props.pageNumber} `
  },
}))

class FakeResizeObserver {
  static all: FakeResizeObserver[] = []
  callback: (entries: Array<{ contentRect: { height: number } }>) => void
  disconnected = false
  constructor(callback: FakeResizeObserver['callback']) {
    this.callback = callback
    FakeResizeObserver.all.push(this)
  }
  observe() {}
  unobserve() {}
  disconnect() {
    this.disconnected = true
  }
}

const ROW_HEIGHT = Math.round(92 * (11 / 8.5)) + 36
const document_ = { name: 'doc' } as never
const show = (changes: Partial<ThumbnailRailProps> = {}) => {
  const props: ThumbnailRailProps = { document: document_, preview: null, pageCount: 40, page: 1, translated: null, onSelect: vi.fn(), onStep: vi.fn(), ...changes }
  const view = render(<ThumbnailRail {...props} />)
  return { props, ...view }
}
const rail = () => screen.getByRole('navigation', { name: WORKSPACE_COPY.thumbnails })
const list = () => rail().firstElementChild as HTMLElement
const resize = (height: number) => {
  Object.defineProperty(list(), 'clientHeight', { value: height, configurable: true })
  act(() => FakeResizeObserver.all.at(-1)?.callback([{ contentRect: { height } }]))
}
const thumbs = () => within(rail()).queryAllByRole('button')

beforeEach(() => {
  seen.pages = []
  FakeResizeObserver.all = []
  vi.stubGlobal('ResizeObserver', FakeResizeObserver)
})
afterEach(() => vi.unstubAllGlobals())

describe('ThumbnailRail', () => {
  describe('the thumbnails', () => {
    it('has a button for each page, named by its number', () => {
      show({ pageCount: 3 })
      expect(thumbs().map((button) => button.getAttribute('aria-label'))).toEqual([1, 2, 3].map(WORKSPACE_COPY.thumbnail))
    })

    it('shows the number of each page', () => {
      show({ pageCount: 3 })
      expect(screen.getByRole('button', { name: WORKSPACE_COPY.thumbnail(2) })).toHaveTextContent('2')
    })

    it('marks the current page, which is the one the keyboard reaches', () => {
      show({ pageCount: 3, page: 2 })
      expect(screen.getByRole('button', { name: WORKSPACE_COPY.thumbnail(2) })).toHaveAttribute('aria-current', 'page')
      expect(screen.getByRole('button', { name: WORKSPACE_COPY.thumbnail(2) })).toHaveAttribute('tabindex', '0')
      expect(screen.getByRole('button', { name: WORKSPACE_COPY.thumbnail(1) })).not.toHaveAttribute('aria-current')
      expect(screen.getByRole('button', { name: WORKSPACE_COPY.thumbnail(1) })).toHaveAttribute('tabindex', '-1')
    })

    it('selects a page', async () => {
      const { props } = show({ pageCount: 3 })
      await userEvent.click(screen.getByRole('button', { name: WORKSPACE_COPY.thumbnail(3) }))
      expect(props.onSelect).toHaveBeenCalledWith(3)
    })

    it('draws each page small, as a thumbnail, with the picture only on the first', () => {
      show({ pageCount: 2, preview: 'blob:p1' })
      expect(seen.pages.map((page) => [page.pageNumber, page.width, page.preview])).toEqual([[1, 92, 'blob:p1'], [2, 92, null]])
      expect(seen.pages[0]?.document).toBe(document_)
    })

    it('shows the picture of page 1, and empty places for the others, until the PDF is there', () => {
      const { container } = show({ pageCount: 2, document: null, preview: 'blob:p1' })
      expect(container.querySelectorAll('img')).toHaveLength(1)
      expect(container.querySelector('img')).toHaveAttribute('src', 'blob:p1')
      expect(seen.pages).toEqual([])
    })

    it('shows only empty places when there is no picture either', () => {
      const { container } = show({ pageCount: 2, document: null, preview: null })
      expect(container.querySelectorAll('img')).toHaveLength(0)
    })
  })

  describe('translated pages', () => {
    it('does not tell translated from untranslated pages when all were translated', () => {
      show({ pageCount: 2, translated: null })
      expect(screen.getByRole('button', { name: WORKSPACE_COPY.thumbnail(1) })).not.toHaveAttribute('data-state')
    })

    it('makes the pages that were translated stand out, and says so', () => {
      show({ pageCount: 3, translated: [2] })
      expect(screen.getByRole('button', { name: WORKSPACE_COPY.thumbnailTranslated(2) })).toHaveAttribute('data-state', 'translated')
      expect(screen.getByRole('button', { name: WORKSPACE_COPY.thumbnail(1) })).toHaveAttribute('data-state', 'untranslated')
      expect(screen.getByRole('button', { name: WORKSPACE_COPY.thumbnail(3) })).toHaveAttribute('data-state', 'untranslated')
    })
  })

  describe('a long document', () => {
    it('is as tall as all of its rows', () => {
      show({ pageCount: 200 })
      expect((list().firstElementChild as HTMLElement).style.height).toBe(`${200 * ROW_HEIGHT}px`)
    })

    it('mounts only the rows near the visible part', () => {
      show({ pageCount: 200 })
      expect(thumbs().length).toBeLessThan(200)
      expect(thumbs().length).toBeGreaterThan(0)
    })

    it('mounts more rows once the height of the list is known', () => {
      show({ pageCount: 200 })
      const before = thumbs().length
      resize(ROW_HEIGHT * 10)
      expect(thumbs().length).toBeGreaterThan(before)
    })

    it('mounts the rows that scroll into view, and drops the ones that left', () => {
      show({ pageCount: 200 })
      resize(ROW_HEIGHT * 5)
      list().scrollTop = ROW_HEIGHT * 100
      fireEvent.scroll(list())
      expect(screen.queryByRole('button', { name: WORKSPACE_COPY.thumbnail(1) })).not.toBeInTheDocument()
      expect(screen.getByRole('button', { name: WORKSPACE_COPY.thumbnail(102) })).toBeInTheDocument()
    })

    it('mounts nothing when scrolled past the end', () => {
      show({ pageCount: 200 })
      list().scrollTop = 100_000
      fireEvent.scroll(list())
      expect(thumbs()).toHaveLength(0)
    })

    it('places each row where it belongs', () => {
      show({ pageCount: 3 })
      expect(screen.getByRole('button', { name: WORKSPACE_COPY.thumbnail(2) })).toHaveStyle({ top: `${ROW_HEIGHT}px`, height: `${ROW_HEIGHT}px` })
    })
  })

  describe('keeping the current page in view', () => {
    it('scrolls down to a page below the visible part', () => {
      const { props, rerender } = show({ pageCount: 40 })
      resize(300)
      rerender(<ThumbnailRail {...props} page={30} />)
      expect(list().scrollTop).toBe(29 * ROW_HEIGHT + ROW_HEIGHT - 300)
    })

    it('scrolls up to a page above the visible part', () => {
      const { props, rerender } = show({ pageCount: 40 })
      resize(300)
      rerender(<ThumbnailRail {...props} page={30} />)
      rerender(<ThumbnailRail {...props} page={2} />)
      expect(list().scrollTop).toBe(ROW_HEIGHT)
    })

    it('does not scroll to a page that is in view', () => {
      const { props, rerender } = show({ pageCount: 40 })
      resize(ROW_HEIGHT * 5)
      list().scrollTop = 0
      rerender(<ThumbnailRail {...props} page={2} />)
      expect(list().scrollTop).toBe(0)
    })
  })

  describe('the keyboard', () => {
    it('steps to the next and previous page with the arrow keys', () => {
      const { props } = show({ pageCount: 5, page: 2 })
      const button = screen.getByRole('button', { name: WORKSPACE_COPY.thumbnail(2) })
      fireEvent.keyDown(button, { key: 'ArrowDown' })
      fireEvent.keyDown(button, { key: 'ArrowUp' })
      expect(props.onStep).toHaveBeenNthCalledWith(1, 1)
      expect(props.onStep).toHaveBeenNthCalledWith(2, -1)
    })

    it('does not let the page move on its own, nor the keys reach the workspace', () => {
      show({ pageCount: 5 })
      const parent = vi.fn()
      document.body.addEventListener('keydown', parent)
      const event = new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })
      screen.getByRole('button', { name: WORKSPACE_COPY.thumbnail(1) }).dispatchEvent(event)
      document.body.removeEventListener('keydown', parent)
      expect(event.defaultPrevented).toBe(true)
      expect(parent).not.toHaveBeenCalled()
    })

    it('leaves other keys alone', () => {
      const { props } = show({ pageCount: 5 })
      const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
      screen.getByRole('button', { name: WORKSPACE_COPY.thumbnail(1) }).dispatchEvent(event)
      expect(props.onStep).not.toHaveBeenCalled()
      expect(event.defaultPrevented).toBe(false)
    })

    it('moves the focus to the current page when it changes, if the focus was in the rail', () => {
      const { props, rerender } = show({ pageCount: 5 })
      screen.getByRole('button', { name: WORKSPACE_COPY.thumbnail(1) }).focus()
      rerender(<ThumbnailRail {...props} page={2} />)
      expect(screen.getByRole('button', { name: WORKSPACE_COPY.thumbnail(2) })).toHaveFocus()
    })

    it('leaves the focus alone when it was elsewhere', () => {
      const { props, rerender } = show({ pageCount: 5 })
      const outside = document.body.appendChild(document.createElement('button'))
      outside.focus()
      rerender(<ThumbnailRail {...props} page={2} />)
      expect(outside).toHaveFocus()
      outside.remove()
    })
  })

  it('stops watching the size when it is no longer shown', () => {
    const { unmount } = show()
    unmount()
    expect(FakeResizeObserver.all.at(-1)?.disconnected).toBe(true)
  })
})
