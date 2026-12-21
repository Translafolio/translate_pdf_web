import { useEffect, useRef } from 'react'
import { useJobs } from '../stores/useJobs'
import { apiClient, unwrap } from '../utils/api/apiClient'
import { isRunSettled } from '../utils/runs/runEvents'
import { useRecentRunsQuery } from './useRuns'

/**
 * After a reload, brings back a toast for each run that is still queued or
 * running, so its progress keeps showing (PLAN.md §5.2, step 6). Runs once.
 */
export const useResumeJobs = () => {
  const { data } = useRecentRunsQuery()
  const resumed = useRef(false)

  useEffect(() => {
    if (!data || resumed.current) return
    resumed.current = true
    const tracked = new Set(useJobs.getState().jobs.map((job) => job.run?.id))
    const unfinished = data.runs.filter((run) => !isRunSettled(run) && !tracked.has(run.id))
    // Oldest first, so the newest toast ends up at the bottom.
    for (const run of unfinished.toReversed()) {
      void unwrap(apiClient.GET('/files/{file_id}', { params: { path: { file_id: run.file_id } } }))
        .then((file) => file.name)
        .catch(() => run.file_id)
        .then((fileName) =>
          useJobs.getState().add({ fileName, fileId: run.file_id, source: null, options: null, run }),
        )
    }
  }, [data])
}
