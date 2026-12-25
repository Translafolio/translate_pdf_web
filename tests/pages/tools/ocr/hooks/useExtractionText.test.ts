import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { EXTRACTION_COPY } from '@/pages/tools/ocr/constants/ocrCopy'
import { useExtractionText } from '@/pages/tools/ocr/hooks/useExtractionText'
import * as downloads from '@/shared/utils/api/downloadPdf'
import { Failure, mockGet } from '@support/mockApi'
import { createQueryWrapper } from '@support/queryWrapper'

const write = vi.fn()
const pages = [{ page: 1, text: 'one' }, { page: 2, text: 'two' }]
const answer = { '/text-extractions/{extraction_id}/pages': pages }
const setup = () => renderHook(() => useExtractionText('ext-1'), { wrapper: createQueryWrapper().wrapper })

/** The text that was handed to the clipboard. */
const copiedText = async () => {
  const [[[item]]] = write.mock.calls as [[{ items: Record<string, Promise<Blob>> }[]]]
  return (await item?.items['text/plain']?.then((blob) => blob.text())) ?? ''
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  write.mockReset().mockResolvedValue(undefined)
  vi.stubGlobal('ClipboardItem', class {
    items: Record<string, Promise<Blob>>
    constructor(items: Record<string, Promise<Blob>>) {
      this.items = items
    }
  })
  Object.defineProperty(navigator, 'clipboard', { value: { write }, configurable: true })
})
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('useExtractionText', () => {
  it('starts with nothing copied, nothing busy and no failure', () => {
    const { result } = setup()
    expect(result.current).toMatchObject({ copied: null, busy: null, failure: null })
  })

  describe('copying a page', () => {
    it('copies its text, and says which page was copied', async () => {
      const { result } = setup()
      await act(() => result.current.copyPage(2, 'two'))
      expect(await copiedText()).toBe('two')
      expect(result.current.copied).toBe(2)
      expect(result.current.failure).toBeNull()
    })

    it('forgets it was copied after 2 seconds', async () => {
      const { result } = setup()
      await act(() => result.current.copyPage(2, 'two'))
      act(() => void vi.advanceTimersByTime(1_999))
      expect(result.current.copied).toBe(2)
      act(() => void vi.advanceTimersByTime(1))
      expect(result.current.copied).toBeNull()
    })

    it('does not forget a newer copy when the older one runs out', async () => {
      const { result } = setup()
      await act(() => result.current.copyPage(1, 'one'))
      act(() => void vi.advanceTimersByTime(1_000))
      await act(() => result.current.copyPage(2, 'two'))
      act(() => void vi.advanceTimersByTime(1_000))
      expect(result.current.copied).toBe(2)
      act(() => void vi.advanceTimersByTime(1_000))
      expect(result.current.copied).toBeNull()
    })

    it('says the browser refused', async () => {
      write.mockRejectedValue(new Error('denied'))
      const { result } = setup()
      await act(() => result.current.copyPage(1, 'one'))
      expect(result.current.failure).toEqual({ title: EXTRACTION_COPY.copyFailed, message: EXTRACTION_COPY.copyBlocked })
      expect(result.current.copied).toBeNull()
    })

    it('forgets an earlier failure when it tries again', async () => {
      write.mockRejectedValueOnce(new Error('denied'))
      const { result } = setup()
      await act(() => result.current.copyPage(1, 'one'))
      await act(() => result.current.copyPage(1, 'one'))
      expect(result.current.failure).toBeNull()
      expect(result.current.copied).toBe(1)
    })
  })

  describe('copying everything', () => {
    it('reads every page, and copies them under their numbers', async () => {
      mockGet(answer)
      const { result } = setup()
      await act(() => result.current.copyAll())
      expect(await copiedText()).toBe('Page 1\n\none\n\n\nPage 2\n\ntwo')
      expect(result.current.copied).toBe('all')
      expect(result.current.busy).toBeNull()
    })

    it('is busy while it reads', async () => {
      let release: (pages: unknown) => void = () => undefined
      mockGet({ '/text-extractions/{extraction_id}/pages': () => new Promise((resolve) => (release = resolve)) })
      const { result } = setup()
      let done: Promise<void> = Promise.resolve()
      act(() => void (done = result.current.copyAll()))
      expect(result.current.busy).toBe('copy')
      await act(async () => {
        release(pages)
        await done
      })
      expect(result.current.busy).toBeNull()
    })

    it('says why when the text could not be read', async () => {
      mockGet({ '/text-extractions/{extraction_id}/pages': new Failure(500) })
      write.mockImplementation(async ([item]: { items: Record<string, Promise<Blob>> }[]) => {
        await item?.items['text/plain']
      })
      const { result } = setup()
      await act(() => result.current.copyAll())
      expect(result.current.failure?.title).toBe(EXTRACTION_COPY.copyFailed)
      expect(result.current.failure?.message).not.toBe(EXTRACTION_COPY.copyBlocked)
      expect(result.current.copied).toBeNull()
      expect(result.current.busy).toBeNull()
    })

    it('says the browser refused, when the text was read', async () => {
      mockGet(answer)
      write.mockRejectedValue(new Error('denied'))
      const { result } = setup()
      await act(() => result.current.copyAll())
      expect(result.current.failure).toEqual({ title: EXTRACTION_COPY.copyFailed, message: EXTRACTION_COPY.copyBlocked })
    })

    it('reads the pages only once, for copying and downloading', async () => {
      const get = mockGet(answer)
      vi.spyOn(downloads, 'saveBlob').mockImplementation(() => undefined)
      const { result } = setup()
      await act(() => result.current.copyAll())
      await act(() => result.current.download('report.pdf'))
      expect(get.mock.calls.filter(([path]) => path === '/text-extractions/{extraction_id}/pages')).toHaveLength(1)
    })
  })

  describe('downloading', () => {
    it('saves the text of every page as a text file named after the document', async () => {
      mockGet(answer)
      const save = vi.spyOn(downloads, 'saveBlob').mockImplementation(() => undefined)
      const { result } = setup()
      await act(() => result.current.download('report.pdf'))
      const [blob, name] = save.mock.calls[0] ?? []
      expect(name).toBe('report.txt')
      expect(blob?.type).toBe('text/plain;charset=utf-8')
      expect(await blob?.text()).toBe('Page 1\n\none\n\n\nPage 2\n\ntwo')
      expect(result.current).toMatchObject({ busy: null, failure: null })
    })

    it('is busy while it reads', async () => {
      let release: (pages: unknown) => void = () => undefined
      mockGet({ '/text-extractions/{extraction_id}/pages': () => new Promise((resolve) => (release = resolve)) })
      vi.spyOn(downloads, 'saveBlob').mockImplementation(() => undefined)
      const { result } = setup()
      let done: Promise<void> = Promise.resolve()
      act(() => void (done = result.current.download('report.pdf')))
      expect(result.current.busy).toBe('download')
      await act(async () => {
        release(pages)
        await done
      })
      expect(result.current.busy).toBeNull()
    })

    it('says it failed, and why', async () => {
      mockGet({ '/text-extractions/{extraction_id}/pages': new Failure(500) })
      const save = vi.spyOn(downloads, 'saveBlob').mockImplementation(() => undefined)
      const { result } = setup()
      await act(() => result.current.download('report.pdf'))
      expect(save).not.toHaveBeenCalled()
      expect(result.current.failure?.title).toBe(EXTRACTION_COPY.downloadFailed)
      expect(result.current.busy).toBeNull()
    })

    it('forgets an earlier failure when it tries again', async () => {
      mockGet({ '/text-extractions/{extraction_id}/pages': new Failure(500) })
      vi.spyOn(downloads, 'saveBlob').mockImplementation(() => undefined)
      const { result } = setup()
      await act(() => result.current.download('report.pdf'))
      mockGet(answer)
      await act(() => result.current.download('report.pdf'))
      expect(result.current.failure).toBeNull()
    })
  })
})
