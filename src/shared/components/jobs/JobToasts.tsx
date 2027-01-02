import { useState } from 'react'
import { JOB_LABELS } from '../../constants/jobLabels'
import { useJobs } from '../../stores/useJobs'
import { cx } from '../../utils/cx'
import ToastRegion from '../ui/ToastRegion'
import JobPill from './JobPill'
import JobToast from './JobToast'
import styles from './jobs.styles'

/** At most this many toasts show at once; the rest wait behind a "+n more" pill. */
const MAX_VISIBLE = 3

/** The bottom-right stack of translations, newest at the bottom (PLAN.md §5.2). */
const JobToasts = () => {
  const jobs = useJobs((state) => state.jobs)
  const pending = useJobs((state) => Object.values(state.batches).reduce((total, count) => total + count, 0))
  const stopPending = useJobs((state) => state.stopPending)
  const announcement = useJobs((state) => state.announcement)
  const [showAll, setShowAll] = useState(false)

  const hidden = showAll ? 0 : Math.max(0, jobs.length - MAX_VISIBLE)
  const visible = jobs.slice(hidden)
  const canCollapseStack = showAll && jobs.length > MAX_VISIBLE

  return (
    <ToastRegion label={JOB_LABELS.region} announcement={announcement}>
      {pending > 0 && (
        <button type="button" className={cx(styles.pill, styles.morePill)} onClick={stopPending}>
          Cancel waiting translations ({pending})
        </button>
      )}
      {hidden > 0 || canCollapseStack ? (
        <button
          type="button"
          className={cx(styles.pill, styles.morePill)}
          aria-expanded={showAll}
          onClick={() => setShowAll(!showAll)}
        >
          {canCollapseStack ? JOB_LABELS.showFewer : JOB_LABELS.showAll(hidden)}
        </button>
      ) : null}
      {visible.map((job) => (job.collapsed ? <JobPill key={job.id} job={job} /> : <JobToast key={job.id} job={job} />))}
    </ToastRegion>
  )
}

export default JobToasts
