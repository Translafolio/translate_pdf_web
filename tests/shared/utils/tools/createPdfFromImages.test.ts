import { beforeEach, describe, expect, it, vi } from 'vitest'
import { sendWithProgress } from '@/shared/utils/api/sendWithProgress'
import { createPdfFromImages } from '@/shared/utils/tools/createPdfFromImages'

vi.mock('@/shared/utils/api/sendWithProgress', () => ({ sendWithProgress: vi.fn() }))

const send = vi.mocked(sendWithProgress)

beforeEach(() => {
  send.mockReset()
  send.mockResolvedValue(new Response('pdf-bytes'))
})

const bodyOf = () => send.mock.calls[0][1].body as FormData

describe('createPdfFromImages', () => {
  it('sends the pictures in order with their turns', async () => {
    const pictures = [
      { file: new File(['1'], '1.png'), quarterTurns: 1 },
      { file: new File(['2'], '2.jpg'), quarterTurns: 0 },
    ]
    const signal = new AbortController().signal
    const onProgress = vi.fn()

    await createPdfFromImages(pictures, { page_size: 'a4' } as never, signal, onProgress)

    expect(send.mock.calls[0][0]).toBe('/tools/images-to-pdf')
    expect(send.mock.calls[0][2]).toEqual({ signal, onProgress })
    const body = bodyOf()
    expect(JSON.parse(await (body.get('options') as Blob).text())).toEqual({
      page_size: 'a4',
      images: [{ quarter_turns: 1 }, { quarter_turns: 0 }],
    })
    expect(body.getAll('files').map((file) => (file as File).name)).toEqual(['1.png', '2.jpg'])
  })
})
