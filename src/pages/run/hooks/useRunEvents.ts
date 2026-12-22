import { useQuery } from '@tanstack/react-query'
import type { RunEvent } from '../../../shared/models/api'
import { apiClient, unwrap } from '../../../shared/utils/api/apiClient'
import { queryKeys } from '../../../shared/utils/api/queryKeys'

/** The API's largest page. */
const PAGE_SIZE = 200
const ACTIVE_REFRESH_MS = 3_000
const END_TYPES = new Set<RunEvent['type']>(['run_completed', 'run_failed', 'run_canceled'])

const readAfter = async (runId: string, known: RunEvent[], signal: AbortSignal): Promise<RunEvent[]> => {
  const events = [...known]
  let page: RunEvent[]
  do {
    page = await unwrap(
      apiClient.GET('/runs/{run_id}/events', {
        params: { path: { run_id: runId }, query: { after: events.at(-1)?.sequence ?? 0, limit: PAGE_SIZE } },
        signal,
      }),
    )
    events.push(...page)
  } while (page.length === PAGE_SIZE)
  return events
}

/**
 * Everything that happened in a run, oldest first. Events never change, so a
 * refresh asks only for the ones after the last known.
 */
export const useRunEvents = (runId: string, active: boolean) => {
  const queryKey = queryKeys.runEvents(runId)
  return useQuery({
    queryKey,
    queryFn: ({ client, signal }) => readAfter(runId, client.getQueryData<RunEvent[]>(queryKey) ?? [], signal),
    refetchInterval: ({ state }) => {
      const last = state.data?.at(-1)
      const ended = !active && (!last || END_TYPES.has(last.type))
      return ended || state.status === 'error' ? false : ACTIVE_REFRESH_MS
    },
  })
}
