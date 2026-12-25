import { beforeEach, describe, expect, it, vi } from 'vitest'
import { sendWithProgress } from '@/shared/utils/api/sendWithProgress'
import { sendToolRequest } from '@/shared/utils/tools/sendToolRequest'

vi.mock('@/shared/utils/api/sendWithProgress', () => ({ sendWithProgress: vi.fn() }))

const send = vi.mocked(sendWithProgress)

beforeEach(() => {
  send.mockReset()
  send.mockResolvedValue(new Response('pdf-bytes'))
})

const bodyOf = () => send.mock.calls[0][1].body as FormData

describe('sendToolRequest', () => {
  it('sends the options as JSON, then each file, and gives the answer file', async () => {
    const files = [new File(['a'], 'a.pdf'), new File(['b'], 'b.pdf')]
    const upload = { signal: new AbortController().signal }

    const blob = await sendToolRequest('/tools/merge', { page_order: null } as never, files, upload)

    expect(await blob.text()).toBe('pdf-bytes')
    expect(send.mock.calls[0][0]).toBe('/tools/merge')
    expect(send.mock.calls[0][2]).toBe(upload)
    const body = bodyOf()
    expect(JSON.parse(await (body.get('options') as Blob).text())).toEqual({ page_order: null })
    expect(body.getAll('files').map((file) => (file as File).name)).toEqual(['a.pdf', 'b.pdf'])
  })

  it('sends no files when there are none', async () => {
    await sendToolRequest('/tools/compress', {} as never, [])
    expect(bodyOf().getAll('files')).toEqual([])
  })
})
