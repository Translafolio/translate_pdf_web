import type { Run } from '../../models/api'
import { apiClient, unwrap } from '../api/apiClient'
import { followEvents } from './followEvents'
import { applyRunEvent, blankRun, isRunSettled } from './runEvents'

export type FollowRunOptions = {
  initial: Run
  /** Called with each new state of the run. */
  onRun: (run: Run) => void
  /** The run no longer exists, such as when its file was deleted. */
  onGone: () => void
  /** Following stopped on its own: the run settled, or is gone. Not called after stopping. */
  onEnd: () => void
}

/** Follows a run live until it settles. Returns a function that stops following. */
export const followRun = ({ initial, onRun, onGone, onEnd }: FollowRunOptions): (() => void) =>
  followEvents({
    streamPath: `/runs/${encodeURIComponent(initial.id)}/events/stream`,
    initial: blankRun(initial),
    applyEvent: applyRunEvent,
    read: (signal) =>
      unwrap(apiClient.GET('/runs/{run_id}', { params: { path: { run_id: initial.id } }, signal })),
    isSettled: isRunSettled,
    /**
     * The replay of a run rendered again passes through states that are over:
     * its first translation, and the end of each earlier render. An end only
     * counts once the server closes the stream, which it does right after it.
     */
    isPassing: (run) => isRunSettled(run) || (initial.rendering && !run.rendering),
    onState: onRun,
    onGone,
    onEnd,
  })
