import { Link } from '@tanstack/react-router'
import { ChevronDown, Download, FileText, RotateCcw, Settings } from 'lucide-react'
import { useEffect, useState, type FocusEvent } from 'react'
import { JOB_LABELS } from '../../constants/jobLabels'
import { RUN_LABELS } from '../../constants/runLabels'
import { useJobActions } from '../../hooks/useJobActions'
import type { Job } from '../../models/jobs'
import { useJobs } from '../../stores/useJobs'
import { isJobCancelable, isJobDone } from '../../utils/jobs/jobStage'
import { canRetry, jobView, type JobView } from '../../utils/jobs/jobView'
import { taskDetails, type ErrorDetails } from '../../utils/errorDetails'
import AdvancedDetails from '../ui/AdvancedDetails'
import Button from '../ui/Button'
import { buttonClasses } from '../ui/buttonClasses'
import IconButton from '../ui/IconButton'
import ProgressRing from '../ui/ProgressRing'
import StepProgress from '../ui/StepProgress'
import Toast from '../ui/Toast'
import styles from './jobs.module.css'

/** Finished toasts close on their own after this long, unless hovered or focused. */
const AUTO_DISMISS_MS = 8_000
const UPLOAD_RING_SIZE = 36

type JobActionsProps = { job: Job; view: JobView }

const JobActions = ({ job, view }: JobActionsProps) => {
  const { cancel, retry, download } = useJobActions()
  const { stage } = view

  if (stage === 'completed' && job.fileId) {
    return (
      <>
        <Link
          to="/documents/$fileId"
          params={{ fileId: job.fileId }}
          className={buttonClasses({ size: 'sm' })}
        >
          <FileText aria-hidden="true" size={16} />
          {JOB_LABELS.open}
        </Link>
        <Button size="sm" variant="primary" leadingIcon={<Download />} onClick={() => download(job)}>
          {JOB_LABELS.download}
        </Button>
      </>
    )
  }
  if (isJobCancelable(stage)) {
    return (
      <Button size="sm" variant="ghost" onClick={() => cancel(job)}>
        {JOB_LABELS.cancel}
      </Button>
    )
  }
  const retryable = canRetry(job, stage)
  if (!retryable && !view.needsSettings) return null
  return (
    <>
      {stage === 'failed' && job.run ? (
        <Link
          to="/documents/$fileId/runs/$runId"
          params={{ fileId: job.run.file_id, runId: job.run.id }}
          className={buttonClasses({ size: 'sm', variant: 'ghost' })}
        >
          {RUN_LABELS.details}
        </Link>
      ) : null}
      {view.needsSettings ? (
        <Link to="/models" className={buttonClasses({ size: 'sm' })}>
          <Settings aria-hidden="true" size={16} />
          {JOB_LABELS.settings}
        </Link>
      ) : null}
      {retryable ? (
        <Button size="sm" variant="primary" leadingIcon={<RotateCcw />} onClick={() => retry(job)}>
          {JOB_LABELS.retry}
        </Button>
      ) : null}
    </>
  )
}

type JobBodyProps = { job: Job; view: JobView; details: ErrorDetails | undefined }

const JobBody = ({ job, view, details }: JobBodyProps) => (
  <>
    {view.steps.length > 0 ? <StepProgress className={styles.stepProgress} steps={view.steps} /> : null}
    <AdvancedDetails
      details={details}
      failedAction={job.failure && !job.fileId ? RUN_LABELS.upload : RUN_LABELS.translate}
      message={view.description}
    />
    {job.notice ? <p className={styles.notice}>{job.notice}</p> : null}
    {job.notice && job.noticeDetails ? (
      <AdvancedDetails {...job.noticeDetails} message={job.notice} />
    ) : null}
  </>
)

/** One translation in the bottom-right stack (PLAN.md §5.2). */
const JobToast = ({ job }: { job: Job }) => {
  const dismiss = useJobs((state) => state.dismiss)
  const toggleCollapsed = useJobs((state) => state.toggleCollapsed)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const view = jobView(job)
  const done = isJobDone(view.stage)
  const details = job.failure?.details ?? (job.run ? taskDetails(job.run) : undefined)
  const hasBody = details || view.steps.length > 0 || job.notice !== null

  useEffect(() => {
    if (!done || hovered || focused) return
    const timer = window.setTimeout(() => dismiss(job.id), AUTO_DISMISS_MS)
    return () => window.clearTimeout(timer)
  }, [done, hovered, focused, dismiss, job.id])

  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false)
  }

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={onBlur}
    >
      <Toast
        title={job.fileName}
        description={view.description}
        tone={view.tone}
        icon={
          view.stage === 'uploading' ? (
            <ProgressRing value={view.progress} label={view.description} size={UPLOAD_RING_SIZE} />
          ) : undefined
        }
        actions={<JobActions job={job} view={view} />}
        controls={
          <IconButton
            label={JOB_LABELS.collapse}
            variant="ghost"
            size="sm"
            icon={<ChevronDown />}
            onClick={() => toggleCollapsed(job.id)}
          />
        }
        onDismiss={() => dismiss(job.id)}
      >
        {hasBody ? <JobBody job={job} view={view} details={details} /> : null}
      </Toast>
    </div>
  )
}

export default JobToast
