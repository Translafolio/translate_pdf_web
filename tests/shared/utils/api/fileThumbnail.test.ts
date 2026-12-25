import { afterEach, describe, expect, it, vi } from 'vitest'
import { loadThumbnail } from '@/shared/utils/api/fileThumbnail'

afterEach(() => vi.unstubAllGlobals())

describe('loadThumbnail', () => {
  it('gives the picture as a data URL', async () => {
    // jsdom's Blob is the one its FileReader can read.
    const picture = { ok: true, status: 200, blob: () => Promise.resolve(new Blob(['img'], { type: 'image/png' })) }
    const fetchMock = vi.fn().mockResolvedValue(picture)
    vi.stubGlobal('fetch', fetchMock)
    const url = await loadThumbnail('a/b', new AbortController().signal)
    expect(url).toMatch(/^data:image\/png;base64,/)
    expect(fetchMock.mock.calls[0][0]).toBe('/v1/files/a%2Fb/thumbnail')
  })

  it('rejects when the picture cannot be read', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('x', { status: 200 })))
    vi.spyOn(FileReader.prototype, 'readAsDataURL').mockImplementation(function (this: FileReader) {
      this.dispatchEvent(new Event('error'))
    })
    await expect(loadThumbnail('f1', new AbortController().signal)).rejects.toThrow("Couldn't read the thumbnail")
  })

  it('rejects with the error of the reader when it has one', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('x', { status: 200 })))
    const problem = new DOMException('bad', 'NotReadableError')
    vi.spyOn(FileReader.prototype, 'error', 'get').mockReturnValue(problem)
    vi.spyOn(FileReader.prototype, 'readAsDataURL').mockImplementation(function (this: FileReader) {
      this.dispatchEvent(new Event('error'))
    })
    await expect(loadThumbnail('f1', new AbortController().signal)).rejects.toBe(problem)
  })
})
