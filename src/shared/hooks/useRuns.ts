import { useQuery } from '@tanstack/react-query'
import type { PdfFile, Run } from '../models/api'
import { useJobs } from '../stores/useJobs'
import { apiClient, unwrap } from '../utils/api/apiClient'
import { queryKeys } from '../utils/api/queryKeys'
import { isRunSettled } from '../utils/runs/runEvents'
import { sumTokenUsage } from '../utils/runs/tokenUsage'

/** The activity feed, notifications and resume read this many of the newest runs. */
const RECENT_LIMIT = 100
/** A document's overview lists this many of its runs. */
const FILE_RUNS_LIMIT = 50
/** Runs started elsewhere (another tab) are picked up this often while any is unfinished. */
const ACTIVE_REFRESH_MS = 10_000

export type RecentRunsPage = {
  /** Newest first. */
  runs: Run[]
  /** False when older runs exist that weren't read. */
  complete: boolean
}

/** The account's newest runs. */
export const useRecentRunsQuery = () =>
  useQuery({
    queryKey: queryKeys.recentRuns,
    queryFn: async ({ signal }): Promise<RecentRunsPage> => {
      const page = await unwrap(apiClient.GET('/runs', { params: { query: { limit: RECENT_LIMIT } }, signal }))
      return { runs: page.items, complete: !page.next_cursor }
    },
    refetchInterval: (query) => (query.state.data?.runs.some((run) => !isRunSettled(run)) ? ACTIVE_REFRESH_MS : false),
  })

export type RecentRuns = {
  /** Newest first, with live progress from this tab's toasts laid over the fetched list. */
  runs: Run[]
  /** False when older runs exist that weren't read. */
  complete: boolean
  isPending: boolean
  error: Error | null
  refetch: () => void
}

const byNewest = (a: Run, b: Run) => b.created_at.localeCompare(a.created_at)

/**
 * The recent runs, kept current by the live streams: a run that finishes in
 * this tab shows as finished at once, before the list is fetched again.
 */
export const useRecentRuns = (): RecentRuns => {
  const { data, isPending, error, refetch } = useRecentRunsQuery()
  const jobs = useJobs((state) => state.jobs)
  const live = new Map<string, Run>()
  for (const job of jobs) if (job.run) live.set(job.run.id, job.run)
  const merged = (data?.runs ?? []).map((run) => live.get(run.id) ?? run)
  const fetched = new Set(merged.map((run) => run.id))
  for (const run of live.values()) if (!fetched.has(run.id)) merged.push(run)
  return {
    runs: merged.toSorted(byNewest),
    complete: data?.complete ?? false,
    isPending,
    error,
    refetch: () => void refetch(),
  }
}

/**
 * A file's latest run: the one the API listed with it, or a newer one that
 * this tab follows live, so chips move while a translation runs.
 */
export const useLiveRun = (file: PdfFile): Run | null => {
  const live = useJobs((state) => {
    let newest: Run | null = null
    for (const job of state.jobs) {
      if (job.run?.file_id === file.id && (!newest || job.run.created_at > newest.created_at)) newest = job.run
    }
    return newest
  })
  const listed = file.latest_run
  if (!live) return listed
  if (!listed || live.created_at >= listed.created_at) return live
  return listed
}

/**
 * Events carry no token counts, so a run followed live keeps the ones it started
 * with. Counts only grow: the fetched ones are newer when they have more calls.
 */
const withFetchedTokens = (live: Run, fetched: Run | undefined): Run =>
  fetched && sumTokenUsage(fetched.token_usage).calls > sumTokenUsage(live.token_usage).calls
    ? { ...live, token_usage: fetched.token_usage }
    : live

/** One run, with live progress from this tab's toast laid over it. */
export const useRun = (runId: string) => {
  const query = useQuery({
    queryKey: queryKeys.run(runId),
    queryFn: ({ signal }) => unwrap(apiClient.GET('/runs/{run_id}', { params: { path: { run_id: runId } }, signal })),
    refetchInterval: ({ state }) => (state.data && !isRunSettled(state.data) ? ACTIVE_REFRESH_MS : false),
  })
  const live = useJobs((state) => state.jobs.find((job) => job.run?.id === runId)?.run ?? null)
  return { ...query, run: live ? withFetchedTokens(live, query.data) : (query.data ?? null) }
}

/** One file's runs, newest first, for its overview and workspace. */
export const useFileRuns = (fileId: string) =>
  useQuery({
    queryKey: queryKeys.fileRuns(fileId),
    queryFn: async ({ signal }) => {
      const runs: Run[] = []
      let cursor: string | undefined
      do {
        const page = await unwrap(
          apiClient.GET('/runs', { params: { query: { file_id: fileId, limit: FILE_RUNS_LIMIT, cursor } }, signal }),
        )
        runs.push(...page.items)
        cursor = page.next_cursor ?? undefined
      } while (cursor)
      return runs
    },
    refetchInterval: (query) => (query.state.data?.some((run) => !isRunSettled(run)) ? ACTIVE_REFRESH_MS : false),
  })

/** One file's runs with live progress from this tab's toasts laid over them, newest first. */
export const useLiveFileRuns = (fileId: string) => {
  const query = useFileRuns(fileId)
  const jobs = useJobs((state) => state.jobs)
  const live = new Map<string, Run>()
  for (const job of jobs) if (job.run?.file_id === fileId) live.set(job.run.id, job.run)
  const merged = (query.data ?? []).map((run) => live.get(run.id) ?? run)
  const fetched = new Set(merged.map((run) => run.id))
  for (const run of live.values()) if (!fetched.has(run.id)) merged.push(run)
  return { ...query, runs: query.data ? merged.toSorted(byNewest) : undefined }
}
