import { CircleAlert, CircleCheck, Info } from 'lucide-react'
import type { ReactNode } from 'react'
import { JOB_LABELS } from '../../constants/jobLabels'
import type { Job } from '../../models/jobs'
import { useJobs } from '../../stores/useJobs'
import { jobView } from '../../utils/jobs/jobView'
import ProgressRing from '../ui/ProgressRing'
import type { ToastTone } from '../ui/Toast'
import styles from './jobs.module.css'

const PILL_RING_SIZE = 28

const DONE_ICON: Record<Exclude<ToastTone, 'progress'>, ReactNode> = {
  success: <CircleCheck />,
  danger: <CircleAlert />,
  neutral: <Info />,
}

/** A collapsed toast: the file name and a ring. Clicking expands it again. */
const JobPill = ({ job }: { job: Job }) => {
  const toggleCollapsed = useJobs((state) => state.toggleCollapsed)
  const view = jobView(job)

  return (
    <button
      type="button"
      className={styles.pill}
      aria-label={`${JOB_LABELS.expand}: ${job.fileName}, ${view.description}`}
      onClick={() => toggleCollapsed(job.id)}
    >
      {view.tone === 'progress' ? (
        <ProgressRing value={view.progress} label={view.description} size={PILL_RING_SIZE} strokeWidth={3} />
      ) : (
        <span className={styles.pillIcon} data-tone={view.tone} aria-hidden="true">
          {DONE_ICON[view.tone]}
        </span>
      )}
      <span className={styles.pillName}>{job.fileName}</span>
    </button>
  )
}

export default JobPill
