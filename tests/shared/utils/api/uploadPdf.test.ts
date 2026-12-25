import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { storePdf, uploadPdf } from '@/shared/utils/api/uploadPdf'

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

describe('storePdf and uploadPdf', () => {
  it('sends the PDF with its encoded name and says when it is new', async () => {
    const result = storePdf(file)
    expect(FakeXhr.last.headers).toMatchObject({ 'Content-Type': 'application/pdf', 'X-File-Name': 'my%20book.pdf' })
    await FakeXhr.last.answer(201, '{"id":"f1"}')
    expect(await result).toEqual({ file: { id: 'f1' }, isNew: true })
  })

  it('says when the account already had the PDF', async () => {
    const result = storePdf(file)
    await FakeXhr.last.answer(200, '{"id":"f1"}')
    expect((await result).isNew).toBe(false)
  })

  it('gives the document', async () => {
    const result = uploadPdf(file)
    await FakeXhr.last.answer(200, '{"id":"f2"}')
    expect(await result).toEqual({ id: 'f2' })
  })
})
