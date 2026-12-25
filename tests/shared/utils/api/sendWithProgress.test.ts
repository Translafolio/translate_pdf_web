import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { storedSession } from '@/shared/utils/storage/storedSession'
import { ApiError } from '@/shared/utils/api/ApiError'
import { isAbortError, sendWithProgress } from '@/shared/utils/api/sendWithProgress'

/** An XMLHttpRequest that a test drives by hand. */
class FakeXhr extends EventTarget {
  static last: FakeXhr
  upload = new EventTarget()
  responseType = ''
  response: Blob | null = null
  status = 0
  headers: Record<string, string> = {}
  responseHeaders: Record<string, string> = {}
  method = ''
  url = ''
  sent: unknown = null
  abort = vi.fn(() => this.dispatchEvent(new Event('abort')))

  constructor() {
    super()
    FakeXhr.last = this
  }

  open(method: string, url: string) {
    this.method = method
    this.url = url
  }

  setRequestHeader(name: string, value: string) {
    this.headers[name] = value
  }

  getResponseHeader(name: string) {
    return this.responseHeaders[name] ?? null
  }

  send(body: unknown) {
    this.sent = body
  }

  /** The server answers, then the request ends. */
  async answer(status: number, body: string | null, headers: Record<string, string> = {}) {
    this.status = status
    // Node's Blob, the kind that `Response` accepts.
    this.response = body === null ? null : await new Response(body).blob()
    this.responseHeaders = headers
    this.dispatchEvent(new Event('load'))
    this.dispatchEvent(new Event('loadend'))
  }
}

beforeEach(() => {
  localStorage.clear()
  vi.stubGlobal('XMLHttpRequest', FakeXhr)
})

afterEach(() => vi.unstubAllGlobals())

const file = new File(['%PDF'], 'my book.pdf', { type: 'application/pdf' })

describe('sendWithProgress', () => {
  it('posts the body with the headers and the session header', () => {
    void sendWithProgress('/files', { body: file, headers: { 'X-Test': '1' } })
    const xhr = FakeXhr.last
    expect(xhr).toMatchObject({ method: 'POST', url: '/v1/files', responseType: 'blob', sent: file })
    expect(xhr.headers).toEqual({ 'X-Test': '1', 'Session-Transport': 'cookie' })
  })

  it('sends without extra headers', () => {
    void sendWithProgress('/files', { body: file })
    expect(FakeXhr.last.headers).toEqual({ 'Session-Transport': 'cookie' })
  })

  it('gives the answer', async () => {
    const result = sendWithProgress('/files', { body: file })
    await FakeXhr.last.answer(201, '{"id":"f1"}', { 'Content-Type': 'application/json' })
    const response = await result
    expect(response.status).toBe(201)
    expect(response.headers.get('Content-Type')).toBe('application/json')
  })

  it('reports progress that it can measure', () => {
    const onProgress = vi.fn()
    void sendWithProgress('/files', { body: file }, { onProgress })
    FakeXhr.last.upload.dispatchEvent(new ProgressEvent('progress', { lengthComputable: true, loaded: 5, total: 10 }))
    FakeXhr.last.upload.dispatchEvent(new ProgressEvent('progress', { lengthComputable: false, loaded: 6, total: 0 }))
    expect(onProgress).toHaveBeenCalledTimes(1)
    expect(onProgress).toHaveBeenCalledWith({ loaded: 5, total: 10 })
  })

  it('ignores progress when nobody listens', () => {
    void sendWithProgress('/files', { body: file })
    expect(() =>
      FakeXhr.last.upload.dispatchEvent(new ProgressEvent('progress', { lengthComputable: true, loaded: 1, total: 2 })),
    ).not.toThrow()
  })

  it('throws the problem of a failed answer, with the retry delay', async () => {
    const result = sendWithProgress('/files', { body: file })
    await FakeXhr.last.answer(429, JSON.stringify({ code: 'too_many_attempts', status: 429, title: 'x' }), {
      'Retry-After': '12',
    })
    const error = (await result.catch((caught: unknown) => caught)) as ApiError
    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 429, code: 'too_many_attempts', retryAfterSeconds: 12 })
  })

  it('throws without a problem when the failed answer is not JSON or empty, and ends the session on 401', async () => {
    storedSession.set({ expiresAt: new Date(Date.now() + 3_600_000).toISOString() })
    const result = sendWithProgress('/files', { body: file })
    await FakeXhr.last.answer(401, null)
    expect(((await result.catch((caught: unknown) => caught)) as ApiError).problem).toBeNull()
    expect(storedSession.get()).toBeNull()
  })

  it('fails on a network error', async () => {
    const result = sendWithProgress('/files', { body: file })
    FakeXhr.last.dispatchEvent(new Event('error'))
    await expect(result).rejects.toBeInstanceOf(TypeError)
  })

  it('stops on an abort signal, and stops listening once it ends', async () => {
    const controller = new AbortController()
    const result = sendWithProgress('/files', { body: file }, { signal: controller.signal })
    controller.abort()
    const error = await result.catch((caught: unknown) => caught)
    expect(isAbortError(error)).toBe(true)
    expect(FakeXhr.last.abort).toHaveBeenCalled()
  })

  it('does not start when the signal is already aborted', async () => {
    const controller = new AbortController()
    controller.abort()
    await expect(sendWithProgress('/files', { body: file }, { signal: controller.signal })).rejects.toMatchObject({
      name: 'AbortError',
    })
  })

  it('removes its listener from the signal once the request ends', async () => {
    const controller = new AbortController()
    const remove = vi.spyOn(controller.signal, 'removeEventListener')
    const result = sendWithProgress('/files', { body: file }, { signal: controller.signal })
    await FakeXhr.last.answer(200, '{}')
    await result
    expect(remove).toHaveBeenCalledWith('abort', expect.any(Function))
  })
})

describe('isAbortError', () => {
  it('is true only for an abort', () => {
    expect(isAbortError(new DOMException('x', 'AbortError'))).toBe(true)
    expect(isAbortError(new DOMException('x', 'DataError'))).toBe(false)
    expect(isAbortError(new Error('x'))).toBe(false)
  })
})
