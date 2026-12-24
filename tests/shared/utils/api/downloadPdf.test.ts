import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { storedSession } from '@/shared/utils/storage/storedSession'
import { ApiError } from '@/shared/utils/api/ApiError'
import { downloadPdf, fetchFile, saveBlob, translatedFileName } from '@/shared/utils/api/downloadPdf'

beforeEach(() => localStorage.clear())
afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('fetchFile', () => {
  it('gives the file of the signed-in user', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('pdf', { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
    const blob = await fetchFile('/files/f1/content')
    expect(await blob.text()).toBe('pdf')
    expect(fetchMock.mock.calls[0][0]).toBe('/v1/files/f1/content')
    expect(fetchMock.mock.calls[0][1].headers).toEqual({ 'Session-Transport': 'cookie' })
  })

  it('throws the problem the API sent', async () => {
    const body = JSON.stringify({ code: 'not_found', status: 404, title: 'Not found' })
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(body, { status: 404 })))
    const error = (await fetchFile('/x').catch((caught: unknown) => caught)) as ApiError
    expect(error).toBeInstanceOf(ApiError)
    expect(error.code).toBe('not_found')
  })

  it('ends the session on a 401 and throws without a problem when the body is not JSON', async () => {
    storedSession.set({ expiresAt: new Date(Date.now() + 3_600_000).toISOString() })
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('<html>', { status: 401 })))
    const error = (await fetchFile('/x').catch((caught: unknown) => caught)) as ApiError
    expect(error.problem).toBeNull()
    expect(storedSession.get()).toBeNull()
  })
})

describe('saveBlob and downloadPdf', () => {
  it('clicks a temporary link and revokes the URL later', () => {
    vi.useFakeTimers()
    const create = vi.fn().mockReturnValue('blob:x')
    const revoke = vi.fn()
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: create, revokeObjectURL: revoke }))
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined)

    saveBlob(new Blob(['x']), 'book.pdf')

    expect(click).toHaveBeenCalledTimes(1)
    expect(document.querySelector('a[download]')).toBeNull()
    expect(revoke).not.toHaveBeenCalled()
    vi.advanceTimersByTime(30_000)
    expect(revoke).toHaveBeenCalledWith('blob:x')
  })

  it('downloads a PDF', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('pdf', { status: 200 })))
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: () => 'blob:y', revokeObjectURL: vi.fn() }))
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined)
    await downloadPdf('/files/f1/content', 'book.pdf')
    expect(click).toHaveBeenCalled()
  })
})

describe('translatedFileName', () => {
  it('puts the language before the extension', () => {
    expect(translatedFileName('report.pdf', 'ES')).toBe('report (ES).pdf')
    expect(translatedFileName('Report.PDF', 'ES')).toBe('Report (ES).pdf')
    expect(translatedFileName('notes', 'ES')).toBe('notes (ES).pdf')
  })
})
