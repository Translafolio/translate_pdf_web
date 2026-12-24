import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import MorePages from '@/pages/tools/ocr/components/MorePages'
import { EXTRACTION_COPY } from '@/pages/tools/ocr/constants/ocrCopy'

class FakeIntersectionObserver {
  static all: FakeIntersectionObserver[] = []
  callback: IntersectionObserverCallback
  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback
    FakeIntersectionObserver.all.push(this)
  }
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return []
  }
}
const near = (isIntersecting: boolean) =>
  act(() => {
    for (const observer of FakeIntersectionObserver.all) observer.callback([{ isIntersecting } as IntersectionObserverEntry], observer as unknown as IntersectionObserver)
  })

beforeEach(() => {
  FakeIntersectionObserver.all = []
  vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver)
})
afterEach(() => vi.unstubAllGlobals())

const show = (props: Partial<Parameters<typeof MorePages>[0]> = {}) => {
  const onMore = vi.fn()
  const view = render(<MorePages shown={25} total={60} loading={false} onMore={onMore} {...props} />)
  return { onMore, ...view }
}

describe('MorePages', () => {
  it('loads more with its button', async () => {
    const { onMore } = show()
    await userEvent.click(screen.getByRole('button', { name: EXTRACTION_COPY.more }))
    expect(onMore).toHaveBeenCalledTimes(1)
  })

  it('says how much is shown', () => {
    show()
    expect(screen.getByText(EXTRACTION_COPY.shown(25, 60))).toBeInTheDocument()
  })

  it('says nothing of the total when it is unknown', () => {
    show({ total: null })
    expect(screen.queryByText(/^Showing/)).not.toBeInTheDocument()
  })

  it('is busy while it loads', () => {
    show({ loading: true })
    expect(screen.getByRole('button', { name: EXTRACTION_COPY.more })).toBeDisabled()
  })

  it('loads more by itself when its end comes near the screen', () => {
    const { onMore } = show()
    expect(onMore).not.toHaveBeenCalled()
    near(true)
    expect(onMore).toHaveBeenCalledTimes(1)
  })

  it('does not load by itself while its end is far, or while loading', () => {
    const { onMore, rerender } = show()
    near(false)
    expect(onMore).not.toHaveBeenCalled()
    rerender(<MorePages shown={25} total={60} loading onMore={onMore} />)
    near(true)
    expect(onMore).not.toHaveBeenCalled()
  })

  it('loads again after each load, if its end is still near', () => {
    const { onMore, rerender } = show()
    near(true)
    rerender(<MorePages shown={25} total={60} loading onMore={onMore} />)
    rerender(<MorePages shown={50} total={60} loading={false} onMore={onMore} />)
    expect(onMore).toHaveBeenCalledTimes(2)
  })
})
