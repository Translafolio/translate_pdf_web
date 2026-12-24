import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { makeEvent, makeRun } from '@support/factories'
import type { RunEvent } from '@/shared/models/api'
import { apiClient } from '@/shared/utils/api/apiClient'
import { followRun } from '@/shared/utils/runs/followRun'

const sse = (...events: RunEvent[]) =>
  events.map((event, index) => `id: ${index + 1}\ndata: ${JSON.stringify({ ...event, sequence: index + 1 })}\n\n`).join('')

const stream = (text: string, open = false) =>
  new Response(
    new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new TextEncoder().encode(text))
        if (!open) controller.close()
      },
    }),
    { status: 200 },
  )

const tick = (ms = 0) => vi.advanceTimersByTimeAsync(ms)

let fetchMock: ReturnType<typeof vi.fn>
beforeEach(() => {
  vi.useFakeTimers()
  fetchMock = vi.fn()
  vi.stubGlobal('fetch', fetchMock)
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const callbacks = () => ({ onRun: vi.fn(), onGone: vi.fn(), onEnd: vi.fn() })

describe('followRun', () => {
  it('follows the events of the run, then shows it as the API has it', async () => {
    const finished = makeRun({ status: 'completed', cache_hit: false })
    const get = vi.spyOn(apiClient, 'GET').mockResolvedValue({ data: finished, response: new Response(null, { status: 200 }) } as never)
    fetchMock.mockResolvedValueOnce(stream(sse(makeEvent({ type: 'run_started' }), makeEvent({ type: 'run_completed' }))))
    const handlers = callbacks()

    followRun({ initial: makeRun({ id: 'a/b' }), ...handlers })
    await tick(0)

    expect(fetchMock.mock.calls[0][0]).toBe('/v1/runs/a%2Fb/events/stream')
    expect(get).toHaveBeenCalledWith('/runs/{run_id}', expect.objectContaining({ params: { path: { run_id: 'a/b' } } }))
    expect(handlers.onRun).toHaveBeenCalledWith(finished)
    expect(handlers.onEnd).toHaveBeenCalledTimes(1)
  })

  it('shows a run that is still going after a short pause', async () => {
    fetchMock.mockResolvedValueOnce(stream(sse(makeEvent({ type: 'run_started' })), true))
    const handlers = callbacks()
    const stop = followRun({ initial: makeRun(), ...handlers })
    await tick(200)
    expect(handlers.onRun).toHaveBeenCalledWith(expect.objectContaining({ status: 'running' }))
    stop()
  })

  it('holds back what a re-render replay passes through', async () => {
    fetchMock.mockResolvedValueOnce(stream(sse(makeEvent({ type: 'run_started' })), true))
    const handlers = callbacks()
    const stop = followRun({ initial: makeRun({ status: 'completed', rendering: true }), ...handlers })
    await tick(200)
    expect(handlers.onRun).not.toHaveBeenCalled()
    stop()
  })

  it('shows a re-render that is under way', async () => {
    fetchMock.mockResolvedValueOnce(
      stream(sse(makeEvent({ type: 'run_completed' }), makeEvent({ type: 'run_queued' })), true),
    )
    const handlers = callbacks()
    const stop = followRun({ initial: makeRun({ status: 'completed', rendering: true }), ...handlers })
    await tick(200)
    expect(handlers.onRun).toHaveBeenCalledWith(expect.objectContaining({ status: 'queued', rendering: true }))
    stop()
  })

  it('says when the run is gone', async () => {
    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ code: 'not_found', status: 404, title: 'x' }), { status: 404 }))
    const handlers = callbacks()
    followRun({ initial: makeRun(), ...handlers })
    await tick(0)
    expect(handlers.onGone).toHaveBeenCalledTimes(1)
  })
})
