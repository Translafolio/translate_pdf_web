import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { RunEvent } from '@/shared/models/api'
import { storedSession } from '@/shared/utils/storage/storedSession'
import { followEvents, type FollowEventsOptions } from '@/shared/utils/runs/followEvents'

type State = { count: number; settled: boolean; label: string }

const event = (sequence: number, type = 'page_completed') => ({ sequence, type, created_at: 'T' }) as unknown as RunEvent
const sse = (...events: RunEvent[]) => events.map((e) => `id: ${e.sequence}\ndata: ${JSON.stringify(e)}\n\n`).join('')

const problem = (status: number, code: string) =>
  new Response(JSON.stringify({ code, status, title: 'x' }), { status })

/** A stream that ends after the given text, or stays open when `open` is true. */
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

/** An open stream that fails when the request is aborted, as a real connection does. */
const openStream = (_url: string, init: RequestInit) => {
  let controller!: ReadableStreamDefaultController<Uint8Array>
  const body = new ReadableStream<Uint8Array>({ start: (c) => { controller = c } })
  init.signal?.addEventListener('abort', () => controller.error(new DOMException('aborted', 'AbortError')))
  return Promise.resolve(new Response(body, { status: 200 }))
}

let fetchMock: ReturnType<typeof vi.fn>

const options = (changes: Partial<FollowEventsOptions<State>> = {}): FollowEventsOptions<State> => ({
  streamPath: '/runs/r1/events/stream',
  initial: { count: 0, settled: false, label: 'initial' },
  applyEvent: (state, e) => ({ ...state, count: state.count + 1, settled: e.type === 'run_completed' }),
  read: vi.fn().mockResolvedValue({ count: 99, settled: true, label: 'read' }),
  isSettled: (state) => state.settled,
  isPassing: () => false,
  onState: vi.fn(),
  onGone: vi.fn(),
  onEnd: vi.fn(),
  ...changes,
})

/** Lets pending promises and timers run. */
const tick = (ms = 0) => vi.advanceTimersByTimeAsync(ms)

beforeEach(() => {
  vi.useFakeTimers()
  localStorage.clear()
  fetchMock = vi.fn()
  vi.stubGlobal('fetch', fetchMock)
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

const states = (o: FollowEventsOptions<State>) => (o.onState as ReturnType<typeof vi.fn>).mock.calls.map((c) => c[0] as State)

describe('followEvents: a stream that ends the work', () => {
  it('batches events, then shows the end as the API has it', async () => {
    fetchMock.mockResolvedValueOnce(stream(sse(event(1), event(2), event(3, 'run_completed'))))
    const o = options()
    followEvents(o)
    await tick(0)
    // Nothing is shown at once: a replay is batched.
    expect(o.onState).toHaveBeenCalledTimes(1)
    expect(states(o)[0]).toMatchObject({ label: 'read' })
    expect(o.onEnd).toHaveBeenCalledTimes(1)
    expect(fetchMock.mock.calls[0][0]).toBe('/v1/runs/r1/events/stream')
    expect(fetchMock.mock.calls[0][1].headers).toMatchObject({ Accept: 'text/event-stream', 'Session-Transport': 'cookie' })
    expect(fetchMock.mock.calls[0][1].headers['Last-Event-ID']).toBeUndefined()
  })

  it('keeps the state it has when the final read fails or is not settled yet', async () => {
    fetchMock.mockImplementation(() => Promise.resolve(stream(sse(event(1, 'run_completed')))))
    const failing = options({ read: vi.fn().mockRejectedValue(new Error('down')) })
    followEvents(failing)
    await tick(0)
    expect(states(failing)[0]).toMatchObject({ count: 1, settled: true })

    const early = options({ read: vi.fn().mockResolvedValue({ count: 5, settled: false, label: 'early' }) })
    followEvents(early)
    await tick(0)
    expect(states(early)[0]).toMatchObject({ count: 1 })
  })

  it('emits a batch of states after a short pause when the stream stays open', async () => {
    fetchMock.mockResolvedValueOnce(stream(sse(event(1), event(2)), true))
    const o = options()
    const stop = followEvents(o)
    await tick(0)
    expect(o.onState).not.toHaveBeenCalled()
    await tick(120)
    expect(states(o)).toEqual([{ count: 2, settled: false, label: 'initial' }])
    stop()
  })

  it('holds back a state that is only passing through', async () => {
    fetchMock.mockResolvedValueOnce(stream(sse(event(1)), true))
    const o = options({ isPassing: () => true })
    const stop = followEvents(o)
    await tick(500)
    expect(o.onState).not.toHaveBeenCalled()
    stop()
  })
})

describe('followEvents: failures', () => {
  it('stops when the session ended', async () => {
    storedSession.set({ expiresAt: new Date(Date.now() + 3_600_000).toISOString() })
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 401 }))
    const o = options()
    followEvents(o)
    await tick(0)
    expect(storedSession.get()).toBeNull()
    expect(o.onEnd).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('says when what it follows is gone', async () => {
    fetchMock.mockResolvedValueOnce(problem(404, 'not_found'))
    const o = options()
    followEvents(o)
    await tick(0)
    expect(o.onGone).toHaveBeenCalledTimes(1)
    expect(o.onEnd).toHaveBeenCalledTimes(1)
  })

  it('tries again with a growing pause after a server error, up to a limit', async () => {
    fetchMock.mockImplementation(() => Promise.resolve(problem(500, 'internal_error')))
    const o = options()
    const stop = followEvents(o)
    await tick(0)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    await tick(1_000)
    expect(fetchMock).toHaveBeenCalledTimes(2)
    await tick(2_000)
    expect(fetchMock).toHaveBeenCalledTimes(3)
    await tick(4_000 + 8_000 + 16_000)
    expect(fetchMock).toHaveBeenCalledTimes(6)
    await tick(30_000)
    expect(fetchMock).toHaveBeenCalledTimes(7)
    await tick(30_000)
    expect(fetchMock).toHaveBeenCalledTimes(8)
    stop()
  })

  it('also retries when there is no body, or the connection fails', async () => {
    fetchMock
      .mockResolvedValueOnce(new Response(null, { status: 200 }))
      .mockRejectedValueOnce(new TypeError('network'))
      .mockResolvedValue(stream(sse(event(1, 'run_completed'))))
    const o = options()
    followEvents(o)
    await tick(0)
    await tick(1_000)
    await tick(2_000)
    expect(fetchMock).toHaveBeenCalledTimes(3)
    expect(o.onEnd).toHaveBeenCalledTimes(1)
  })

  it('asks again from the last event it saw, starting the pause over', async () => {
    fetchMock
      .mockResolvedValueOnce(stream(sse(event(4), event(5))))
      .mockResolvedValue(stream(sse(event(6, 'run_completed'))))
    const o = options()
    followEvents(o)
    await tick(0)
    await tick(1_000)
    expect(fetchMock.mock.calls[1][1].headers['Last-Event-ID']).toBe('5')
    expect(o.onEnd).toHaveBeenCalledTimes(1)
  })

  it('drops a connection that went silent, and connects again', async () => {
    fetchMock
      .mockImplementationOnce(openStream)
      .mockResolvedValue(stream(sse(event(1, 'run_completed'))))
    const o = options()
    followEvents(o)
    await tick(45_000)
    await tick(1_000)
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(o.onEnd).toHaveBeenCalledTimes(1)
  })

  it('does not drop a connection that keeps sending', async () => {
    const controllerRef: { current: ReadableStreamDefaultController<Uint8Array> | null } = { current: null }
    fetchMock.mockResolvedValueOnce(
      new Response(new ReadableStream<Uint8Array>({ start: (controller) => { controllerRef.current = controller } }), { status: 200 }),
    )
    followEvents(options())
    await tick(0)
    for (let i = 0; i < 3; i += 1) {
      await tick(30_000)
      controllerRef.current?.enqueue(new TextEncoder().encode(': ping\n\n'))
      await tick(0)
    }
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})

describe('followEvents: polling', () => {
  const tooMany = () => problem(429, 'too_many_streams')

  it('reads the state every few seconds until it settles', async () => {
    fetchMock.mockResolvedValueOnce(tooMany())
    const read = vi
      .fn()
      .mockResolvedValueOnce({ count: 1, settled: false, label: 'a' })
      .mockResolvedValueOnce({ count: 2, settled: true, label: 'b' })
    const o = options({ read })
    followEvents(o)
    await tick(0)
    expect(read).toHaveBeenCalledTimes(1)
    await tick(3_000)
    expect(read).toHaveBeenCalledTimes(2)
    expect(states(o).map((s) => s.label)).toEqual(['a', 'b'])
    expect(o.onEnd).toHaveBeenCalledTimes(1)
  })

  it('goes on after an error', async () => {
    fetchMock.mockResolvedValueOnce(tooMany())
    const read = vi
      .fn()
      .mockRejectedValueOnce(new Error('blip'))
      .mockResolvedValueOnce({ count: 2, settled: true, label: 'b' })
    const o = options({ read })
    followEvents(o)
    await tick(0)
    await tick(3_000)
    expect(read).toHaveBeenCalledTimes(2)
    expect(o.onEnd).toHaveBeenCalledTimes(1)
  })

  it('says when it is gone, and stops when the session ended', async () => {
    const { ApiError } = await import('@/shared/utils/api/ApiError')
    fetchMock.mockImplementation(() => Promise.resolve(tooMany()))
    const gone = options({ read: vi.fn().mockRejectedValue(new ApiError(404, null, null)) })
    followEvents(gone)
    await tick(0)
    expect(gone.onGone).toHaveBeenCalledTimes(1)

    const unauthorized = options({ read: vi.fn().mockRejectedValue(new ApiError(401, null, null)) })
    followEvents(unauthorized)
    await tick(0)
    expect(unauthorized.read).toHaveBeenCalledTimes(1)
    expect(unauthorized.onGone).not.toHaveBeenCalled()
  })

  it('shows nothing from a read that came back after it was stopped', async () => {
    fetchMock.mockResolvedValueOnce(tooMany())
    let finishRead!: (state: State) => void
    const read = vi.fn().mockReturnValue(new Promise<State>((resolve) => { finishRead = resolve }))
    const o = options({ read })
    const stop = followEvents(o)
    await tick(0)
    stop()
    finishRead({ count: 1, settled: false, label: 'late' })
    await tick(0)
    expect(o.onState).not.toHaveBeenCalled()
  })

  it('stops polling when told to stop', async () => {
    fetchMock.mockResolvedValueOnce(tooMany())
    const read = vi.fn().mockResolvedValue({ count: 1, settled: false, label: 'a' })
    const o = options({ read })
    const stop = followEvents(o)
    await tick(0)
    stop()
    await tick(10_000)
    expect(read).toHaveBeenCalledTimes(1)
    expect(o.onEnd).not.toHaveBeenCalled()
  })
})

describe('followEvents: stopping', () => {
  it('shows nothing more and does not report an end', async () => {
    fetchMock.mockResolvedValueOnce(stream(sse(event(1)), true))
    const o = options()
    const stop = followEvents(o)
    await tick(0)
    stop()
    await tick(5_000)
    expect(o.onState).not.toHaveBeenCalled()
    expect(o.onEnd).not.toHaveBeenCalled()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('stops while waiting to connect again', async () => {
    fetchMock.mockImplementation(() => Promise.resolve(problem(500, 'internal_error')))
    const o = options()
    const stop = followEvents(o)
    await tick(0)
    stop()
    await tick(60_000)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('stops while connecting, when the request fails because of it', async () => {
    fetchMock.mockImplementation((_url: string, init: RequestInit) =>
      new Promise((_resolve, reject) => init.signal?.addEventListener('abort', () => reject(new DOMException('x', 'AbortError')))),
    )
    const o = options()
    const stop = followEvents(o)
    await tick(0)
    stop()
    await tick(0)
    expect(o.onEnd).not.toHaveBeenCalled()
  })

  it('works without an end callback', async () => {
    fetchMock.mockResolvedValueOnce(problem(404, 'not_found'))
    const o = options({ onEnd: undefined })
    followEvents(o)
    await tick(0)
    expect(o.onGone).toHaveBeenCalled()
  })
})
