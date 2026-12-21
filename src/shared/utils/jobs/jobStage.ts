import { JOB_ANNOUNCEMENTS } from '../../constants/jobLabels'
import { STEP_LABELS } from '../../constants/runLabels'
import type { RunStep } from '../../models/api'
import type { Job, JobStage } from '../../models/jobs'

const RUN_STAGE: Record<NonNullable<Job['run']>['status'], JobStage> = {
  queued: 'queued',
  running: 'running',
  completed: 'completed',
  failed: 'failed',
  canceled: 'canceled',
}

export const jobStage = (job: Job): JobStage => {
  if (job.failure) return 'error'
  if (job.upload) return 'uploading'
  if (!job.run) return 'starting'
  if (job.run.rendering) return 'updating'
  return RUN_STAGE[job.run.status]
}

/** Toasts of these stages can be canceled. */
export const isJobCancelable = (stage: JobStage) =>
  stage === 'uploading' || stage === 'queued' || stage === 'running' || stage === 'updating'

/** These stages close on their own after a while (PLAN.md §5.2). */
export const isJobDone = (stage: JobStage) => stage === 'completed' || stage === 'canceled'

/** The step under way: the running one, or the last one that started. */
export const currentStep = (job: Job): RunStep | null => {
  const steps = job.run?.steps ?? []
  return steps.find((step) => step.status === 'running') ?? steps.findLast((step) => step.status !== 'pending') ?? null
}

/** Spoken only when it changes: the step or the end state, never page counts. */
export const jobAnnouncement = (job: Job) => {
  const stage = jobStage(job)
  const step = stage === 'running' ? currentStep(job) : null
  const label = step ? STEP_LABELS[step.name] : JOB_ANNOUNCEMENTS[stage === 'running' ? 'starting' : stage]
  return `${job.fileName}: ${label}`
}
