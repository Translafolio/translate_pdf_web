import { useQuery } from '@tanstack/react-query'
import type { Run } from '../../../shared/models/api'
import { useJobs } from '../../../shared/stores/useJobs'
import { apiClient, unwrap } from '../../../shared/utils/api/apiClient'
import { queryKeys } from '../../../shared/utils/api/queryKeys'
import { isRunSettled } from '../../../shared/utils/runs/runEvents'

export const HISTORY_DAYS = 30
const PAGE_SIZE = 200
/** At most this many pages are read, so a very busy account stays quick. */
const MAX_PAGES = 10
const ACTIVE_REFRESH_MS = 10_000
const DAY_MS = 86_400_000

type RunHistory = { runs: Run[]; complete: boolean }

/** Pages through `GET /runs`, newest first, until runs are older than the period. */
const readHistory = async (signal: AbortSignal): Promise<RunHistory> => {
  const since = new Date(Date.now() - HISTORY_DAYS * DAY_MS).toISOString()
  const runs: Run[] = []
  let cursor: string | undefined
  for (let page = 0; page < MAX_PAGES; page++) {
    const result = await unwrap(apiClient.GET('/runs', { params: { query: { limit: PAGE_SIZE, cursor } }, signal }))
    const recent = result.items.filter((run) => run.created_at >= since)
    runs.push(...recent)
    if (!result.next_cursor || recent.length < result.items.length) return { runs, complete: true }
    cursor = result.next_cursor
  }
  return { runs, complete: false }
}

const byNewest = (a: Run, b: Run) => b.created_at.localeCompare(a.created_at)

/** The last 30 days of runs, with live progress from this tab laid over them. */
export const useRunHistory = () => {
  const query = useQuery({
    queryKey: [...queryKeys.runs, 'history', HISTORY_DAYS],
    queryFn: ({ signal }) => readHistory(signal),
    refetchInterval: (current) =>
      current.state.data?.runs.some((run) => !isRunSettled(run)) ? ACTIVE_REFRESH_MS : false,
  })
  const jobs = useJobs((state) => state.jobs)
  const live = new Map<string, Run>()
  for (const job of jobs) if (job.run) live.set(job.run.id, job.run)
  const merged = (query.data?.runs ?? []).map((run) => live.get(run.id) ?? run)
  const fetched = new Set(merged.map((run) => run.id))
  for (const run of live.values()) if (!fetched.has(run.id)) merged.push(run)
  return {
    runs: query.data ? merged.toSorted(byNewest) : undefined,
    complete: query.data?.complete ?? true,
    isPending: query.isPending,
    error: query.error,
    refetch: () => void query.refetch(),
  }
}
