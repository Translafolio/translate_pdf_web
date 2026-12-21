import { lazy, Suspense } from 'react'
import { useResumeJobs } from '../../hooks/useResumeJobs'
import { useJobs } from '../../stores/useJobs'
import { useTranslateDialog } from '../../stores/useTranslateDialog'
import MoveToFolderDialog from '../folders/MoveToFolderDialog'
import JobToasts from './JobToasts'
import RunFollower from './RunFollower'

// The form pulls in zod and react-hook-form: load it the first time it opens.
const TranslateDialog = lazy(() => import('../translate/TranslateDialog'))

/**
 * The translate flow's always-mounted parts, inside the signed-in shell: the
 * dialog, the toast stack and one live follower per unfinished run. They
 * persist across routes, so the user can submit a file and move on (§5.2).
 */
const JobsHost = () => {
  useResumeJobs()
  const jobs = useJobs((state) => state.jobs)
  const dialogRequested = useTranslateDialog((state) => state.session > 0)

  return (
    <>
      {jobs.map((job) =>
        job.run && job.following ? (
          <RunFollower key={`${job.id}:${job.run.id}`} jobId={job.id} run={job.run} />
        ) : null,
      )}
      <JobToasts />
      <MoveToFolderDialog />
      {dialogRequested ? (
        <Suspense fallback={null}>
          <TranslateDialog />
        </Suspense>
      ) : null}
    </>
  )
}

export default JobsHost
