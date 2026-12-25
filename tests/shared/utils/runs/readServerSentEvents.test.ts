import { describe, expect, it, vi } from 'vitest'
import { readServerSentEvents, type ServerSentEvent } from '@/shared/utils/runs/readServerSentEvents'

const streamOf = (...chunks: string[]) => {
  const encoder = new TextEncoder()
  return new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(encoder.encode(chunk))
      controller.close()
    },
  })
}

const collect = async (body: ReadableStream<Uint8Array>, onChunk?: () => void) => {
  const events: ServerSentEvent[] = []
  for await (const event of readServerSentEvents(body, onChunk)) events.push(event)
  return events
}

describe('readServerSentEvents', () => {
  it('reads the fields of an event', async () => {
    const events = await collect(streamOf('id: 7\nevent: step\ndata: {"a":1}\n\n'))
    expect(events).toEqual([{ id: '7', event: 'step', data: '{"a":1}' }])
  })

  it('names an event "message" and has no id by default', async () => {
    expect(await collect(streamOf('data: hi\n\n'))).toEqual([{ id: null, event: 'message', data: 'hi' }])
  })

  it('joins several data lines', async () => {
    expect((await collect(streamOf('data: a\ndata: b\n\n')))[0].data).toBe('a\nb')
  })

  it('reads every kind of line break', async () => {
    expect(await collect(streamOf('data: a\r\n\r\ndata: b\r\rdata: c\n\n'))).toHaveLength(3)
  })

  it('skips comments, empty blocks and blocks without data', async () => {
    expect(await collect(streamOf(': keep-alive\n\nevent: x\n\n\n\ndata: ok\n\n'))).toEqual([
      { id: null, event: 'message', data: 'ok' },
    ])
  })

  it('reads fields without a colon, and a value with no leading space', async () => {
    expect(await collect(streamOf('data\n\ndata:x\n\n'))).toEqual([
      { id: null, event: 'message', data: '' },
      { id: null, event: 'message', data: 'x' },
    ])
  })

  it('ignores fields it does not know', async () => {
    expect(await collect(streamOf('retry: 5\ndata: a\n\n'))).toHaveLength(1)
  })

  it('joins an event split over chunks, even inside a character', async () => {
    const bytes = new TextEncoder().encode('data: ñ\n\n')
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(bytes.slice(0, 7))
        controller.enqueue(bytes.slice(7))
        controller.close()
      },
    })
    expect((await collect(body))[0].data).toBe('ñ')
  })

  it('drops an event that never ended', async () => {
    expect(await collect(streamOf('data: a\n\ndata: unfinished'))).toHaveLength(1)
  })

  it('reports every chunk, including keep-alives', async () => {
    const onChunk = vi.fn()
    await collect(streamOf(': ping\n\n', 'data: a\n\n'), onChunk)
    expect(onChunk).toHaveBeenCalledTimes(2)
  })

  it('closes the connection when the caller stops early, and when closing fails', async () => {
    const cancel = vi.fn().mockRejectedValue(new Error('already closed'))
    const body = {
      getReader: () => ({
        read: vi.fn().mockResolvedValue({ done: false, value: new TextEncoder().encode('data: a\n\n') }),
        cancel,
      }),
    } as unknown as ReadableStream<Uint8Array>
    for await (const event of readServerSentEvents(body)) {
      expect(event.data).toBe('a')
      break
    }
    expect(cancel).toHaveBeenCalled()
  })
})
