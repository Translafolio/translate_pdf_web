import type { ToastTone } from '../../components/ui/Toast'
import type { ProgressStep } from '../../components/ui/StepProgress'
import { JOB_LABELS } from '../../constants/jobLabels'
import { STEP_LABELS } from '../../constants/runLabels'
import type { Run } from '../../models/api'
import type { Job, JobFailure, JobStage } from '../../models/jobs'
import { languagePair, renderingProgress, runProgress } from '../runs/documentStatus'
import { renderingFailed } from '../runs/runEvents'
import { runFailureHelp } from '../runs/runFailure'
import { currentStep, jobStage } from './jobStage'

export type JobView = {
  stage: JobStage
  tone: ToastTone
  description: string
  /** Overall share done, from 0 to 1, for the collapsed pill's ring. */
  progress: number
  steps: ProgressStep[]
  /** The fix is in the model settings. */
  needsSettings: boolean
}

const STAGE_TONE: Record<JobStage, ToastTone> = {
  uploading: 'progress',
  starting: 'progress',
  queued: 'progress',
  running: 'progress',
  updating: 'progress',
  completed: 'success',
  failed: 'danger',
  canceled: 'neutral',
  error: 'danger',
}

export const toProgressSteps = (run: Run, only?: Run['steps'][number]['name']): ProgressStep[] =>
  run.steps
    .filter((step) => !only || step.name === only)
    .map((step) => ({
      id: step.name,
      label: STEP_LABELS[step.name],
      status: step.status,
      completed: step.completed_pages,
      cached: step.cached_pages,
      total: step.total_pages,
    }))

const percent = (share: number) => `${Math.round(share * 100)}%`

const runningDescription = (job: Job) => {
  const step = currentStep(job)
  if (!step) return JOB_LABELS.starting
  const label = STEP_LABELS[step.name]
  return step.total_pages ? `${label} · ${JOB_LABELS.pageCount(step.completed_pages, step.total_pages)}` : label
}

const completedDescription = (run: Run) => {
  if (renderingFailed(run)) return JOB_LABELS.renderFailed
  if (run.cache_hit) return `${JOB_LABELS.fromCache} · ${languagePair(run)}`
  return `${JOB_LABELS.completed} · ${languagePair(run)}`
}

/** The run of a job in a stage that only a run can lead to: completed, failed. */
const runOf = (job: Job) => job.run as Run

const describe = (job: Job, stage: JobStage): string => {
  switch (stage) {
    case 'uploading': {
      const share = job.upload && job.upload.total > 0 ? job.upload.loaded / job.upload.total : 0
      return `${JOB_LABELS.uploading} · ${percent(share)}`
    }
    case 'starting':
      return JOB_LABELS.starting
    case 'queued':
      return JOB_LABELS.queued
    case 'running':
      return runningDescription(job)
    case 'updating':
      return JOB_LABELS.updating
    case 'completed':
      return completedDescription(runOf(job))
    case 'failed':
      return runFailureHelp(runOf(job)).message
    case 'canceled':
      return JOB_LABELS.canceled
    case 'error':
      // Only a failure puts a job in the error stage.
      return (job.failure as JobFailure).message
  }
}

const progressOf = (job: Job, stage: JobStage) => {
  if (stage === 'uploading') return job.upload && job.upload.total > 0 ? job.upload.loaded / job.upload.total : 0
  if (!job.run) return 0
  if (stage === 'updating') return renderingProgress(job.run)
  return runProgress(job.run)
}

const stepsOf = (job: Job, stage: JobStage): ProgressStep[] => {
  if (!job.run) return []
  if (stage === 'updating') return toProgressSteps(job.run, 'rendering')
  if (stage === 'queued' || stage === 'running') return toProgressSteps(job.run)
  return []
}

const needsSettingsFor = (job: Job, stage: JobStage) => {
  if (stage === 'error') return (job.failure as JobFailure).needsSettings
  if (stage === 'failed') return runFailureHelp(runOf(job)).needsSettings
  return false
}

/** Everything a toast shows for a job, derived from its state. */
export const jobView = (job: Job): JobView => {
  const stage = jobStage(job)
  return {
    stage,
    tone: STAGE_TONE[stage],
    description: describe(job, stage),
    progress: progressOf(job, stage),
    steps: stepsOf(job, stage),
    needsSettings: needsSettingsFor(job, stage),
  }
}

/** Whether Try again can start the job again. */
export const canRetry = (job: Job, stage: JobStage) =>
  (stage === 'failed' || stage === 'error') && Boolean(job.options ?? job.run) && Boolean(job.fileId ?? job.source)
