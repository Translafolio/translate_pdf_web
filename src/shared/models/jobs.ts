import type { ErrorDetails } from '../utils/errorDetails'
import type { PdfFile, Run, RunOptions } from './api'

/** Enough of a stored file to start a run of it. */
export type StoredFileRef = Pick<PdfFile, 'id' | 'name'>

/** Where a job's PDF comes from: a new upload, or a file the account already has. */
export type JobSource = { kind: 'upload'; file: File } | { kind: 'stored'; file: StoredFileRef }

export type JobFailure = {
  details?: ErrorDetails
  message: string
  /** The fix is in the model settings, so the toast links there. */
  needsSettings: boolean
}

/** One translation the user started, shown as a toast until dismissed (PLAN.md §5.2). */
export type Job = {
  id: string
  fileName: string
  fileId: string | null
  /** Null for jobs restored after a reload: only their run is known. */
  source: JobSource | null
  options: RunOptions | null
  /** Bytes sent so far, while the PDF uploads. */
  upload: { loaded: number; total: number } | null
  run: Run | null
  /** A follower reads the run's events until its stream ends. */
  following: boolean
  /** Why uploading or starting the run failed. A failed run carries its own error. */
  failure: JobFailure | null
  /** A problem that doesn't end the job, such as a download that failed. */
  noticeDetails?: { failedAction: string; details?: ErrorDetails }
  notice: string | null
  collapsed: boolean
}

export type JobStage =
  | 'uploading'
  | 'starting'
  | 'queued'
  | 'running'
  | 'updating'
  | 'completed'
  | 'failed'
  | 'canceled'
  | 'error'
