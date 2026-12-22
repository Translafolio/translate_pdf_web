import { useResumeJobs } from '../../hooks/useResumeJobs'
import { useJobs } from '../../stores/useJobs'
import MoveToFolderDialog from '../folders/MoveToFolderDialog'
import JobToasts from './JobToasts'
import RunFollower from './RunFollower'

/**
 * The translate flow's always-mounted parts, inside the signed-in shell: the
 * toast stack and one live follower per unfinished run. They
 * persist across routes, so the user can submit a file and move on (§5.2).
 */
const JobsHost = () => {
  useResumeJobs()
  const jobs = useJobs((state) => state.jobs)

  return (
    <>
      {jobs.map((job) =>
        job.run && job.following ? (
          <RunFollower key={`${job.id}:${job.run.id}`} jobId={job.id} run={job.run} />
        ) : null,
      )}
      <JobToasts />
      <MoveToFolderDialog />
    </>
  )
}

export default JobsHost
