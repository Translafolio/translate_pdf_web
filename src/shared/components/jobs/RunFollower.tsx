import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { PROBLEM_MESSAGES } from '../../constants/problemMessages'
import type { Run } from '../../models/api'
import { useJobs } from '../../stores/useJobs'
import { queryKeys } from '../../utils/api/queryKeys'
import { followRun } from '../../utils/runs/followRun'

export type RunFollowerProps = {
  jobId: string
  run: Run
}

/**
 * Follows one unfinished run live and writes its progress into the job.
 * Renders nothing; mounted by JobsHost while the job is `following`.
 */
const RunFollower = ({ jobId, run }: RunFollowerProps) => {
  const queryClient = useQueryClient()
  // The stream rebuilds the state from the start, so later props aren't needed.
  const [initial] = useState(run)

  useEffect(
    () =>
      followRun({
        initial,
        onRun: (next) => {
          const previous = useJobs.getState().jobs.find((job) => job.id === jobId)?.run
          useJobs.getState().setRun(jobId, next)
          // Progress comes from the stream; lists change only when the status does.
          if (previous?.status !== next.status) {
            void queryClient.invalidateQueries({ queryKey: queryKeys.runs })
            void queryClient.invalidateQueries({ queryKey: queryKeys.files })
            void queryClient.invalidateQueries({ queryKey: queryKeys.tokenUsage })
          }
        },
        onGone: () =>
          useJobs.getState().fail(jobId, { message: PROBLEM_MESSAGES.not_found, needsSettings: false }),
        onEnd: () => useJobs.getState().stopFollowing(jobId),
      }),
    [initial, jobId, queryClient],
  )

  return null
}

export default RunFollower
