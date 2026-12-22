import type { Run, RunEvent } from '../../models/api'
import { API_BASE_URL, apiClient, authorizationHeader, notifyUnauthorized, unwrap } from '../api/apiClient'
import { ApiError, isApiError } from '../api/ApiError'
import { readServerSentEvents } from './readServerSentEvents'
import { applyRunEvent, blankRun, isRunSettled } from './runEvents'

const FIRST_RETRY_MS = 1_000
const MAX_RETRY_MS = 30_000
const POLL_INTERVAL_MS = 3_000
/**
 * The API sends a keep-alive comment every 15 s while a run is idle. Three
 * missed ones mean the connection died without closing (a proxy can do that).
 */
const STREAM_IDLE_MS = 45_000
/** Batches progress so a replay of many events doesn't re-render per event. */
const EMIT_INTERVAL_MS = 120

export type FollowRunOptions = {
  initial: Run
  /** Called with each new state of the run. */
  onRun: (run: Run) => void
  /** The run no longer exists, such as when its file was deleted. */
  onGone: () => void
  /** Following stopped on its own: the run settled, or is gone. Not called after stopping. */
  onEnd: () => void
}

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve) => {
    const timer = window.setTimeout(resolve, ms)
    signal.addEventListener('abort', () => {
      window.clearTimeout(timer)
      resolve()
    })
  })

const readProblem = async (response: Response) => {
  const body: unknown = await response.json().catch(() => null)
  return ApiError.fromResponse(response, body)
}

/**
 * Follows a run live until it settles (PLAN.md §5.2): reads its event stream,
 * reconnects with `Last-Event-ID` and backoff, and polls `GET /runs/{id}` when
 * the server refuses more streams. Returns a function that stops following.
 */
export const followRun = ({ initial, onRun, onGone, onEnd }: FollowRunOptions): (() => void) => {
  const controller = new AbortController()
  const { signal } = controller
  const streamUrl = `${API_BASE_URL}/runs/${encodeURIComponent(initial.id)}/events/stream`
  let state = blankRun(initial)
  let lastSequence = 0
  let emitTimer = 0

  const flush = () => {
    window.clearTimeout(emitTimer)
    emitTimer = 0
    if (!signal.aborted) onRun(state)
  }

  const emit = (next: Run, urgent: boolean) => {
    state = next
    if (urgent) flush()
    else if (!emitTimer) emitTimer = window.setTimeout(flush, EMIT_INTERVAL_MS)
  }

  /** The finished run as the API has it: events don't say why a provider refused. */
  const readFinished = async (): Promise<Run> => {
    try {
      const run = await unwrap(apiClient.GET('/runs/{run_id}', { params: { path: { run_id: initial.id } }, signal }))
      return isRunSettled(run) ? run : state
    } catch {
      return state
    }
  }

  const poll = async () => {
    while (!signal.aborted) {
      try {
        const run = await unwrap(apiClient.GET('/runs/{run_id}', { params: { path: { run_id: initial.id } }, signal }))
        emit(run, true)
        if (isRunSettled(run)) return
      } catch (error) {
        if (signal.aborted || (isApiError(error) && error.status === 401)) return
        if (isApiError(error) && error.status === 404) return onGone()
      }
      await wait(POLL_INTERVAL_MS, signal)
    }
  }

  /** Returns true when the stream should be opened again. */
  const readStream = async (): Promise<boolean | 'poll'> => {
    const headers: Record<string, string> = { ...authorizationHeader(), Accept: 'text/event-stream' }
    if (lastSequence > 0) headers['Last-Event-ID'] = String(lastSequence)
    // One controller per connection: the watchdog drops this one, not the whole follow.
    const connection = new AbortController()
    const stopConnection = () => connection.abort()
    signal.addEventListener('abort', stopConnection)
    let idleTimer = 0
    const resetWatchdog = () => {
      window.clearTimeout(idleTimer)
      idleTimer = window.setTimeout(stopConnection, STREAM_IDLE_MS)
    }
    try {
      resetWatchdog()
      return await readConnection(headers, connection.signal, resetWatchdog)
    } finally {
      window.clearTimeout(idleTimer)
      signal.removeEventListener('abort', stopConnection)
    }
  }

  const readConnection = async (
    headers: Record<string, string>,
    connectionSignal: AbortSignal,
    onActivity: () => void,
  ): Promise<boolean | 'poll'> => {
    const response = await fetch(streamUrl, { headers, signal: connectionSignal, cache: 'no-store' })
    if (response.status === 401) {
      notifyUnauthorized()
      return false
    }
    if (!response.ok || !response.body) {
      const error = await readProblem(response)
      if (error.code === 'too_many_streams') return 'poll'
      if (error.status === 404) {
        onGone()
        return false
      }
      return true
    }
    for await (const message of readServerSentEvents(response.body, onActivity)) {
      const event = JSON.parse(message.data) as RunEvent
      lastSequence = event.sequence
      const next = applyRunEvent(state, event)
      emit(next, next.status !== state.status || next.rendering !== state.rendering || isRunSettled(next))
    }
    if (isRunSettled(state)) state = await readFinished()
    flush()
    return !isRunSettled(state)
  }

  const run = async () => {
    let delay = FIRST_RETRY_MS
    while (!signal.aborted) {
      const sequenceBefore = lastSequence
      let next: boolean | 'poll'
      try {
        next = await readStream()
      } catch {
        if (signal.aborted) return
        next = true
      }
      if (next === 'poll') return poll()
      if (!next) return
      // Events arrived: the connection worked, so start the backoff again.
      if (lastSequence > sequenceBefore) delay = FIRST_RETRY_MS
      await wait(delay, signal)
      delay = Math.min(delay * 2, MAX_RETRY_MS)
    }
  }

  void run().then(() => {
    flush()
    if (!signal.aborted) onEnd()
  })
  return () => {
    window.clearTimeout(emitTimer)
    controller.abort()
  }
}
