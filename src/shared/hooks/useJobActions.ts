import { useQueryClient, type QueryClient } from '@tanstack/react-query'
import { JOB_LABELS } from '../constants/jobLabels'
import { RUN_LABELS } from '../constants/runLabels'
import type { PdfFile, Run, RunOptions } from '../models/api'
import type { Job, JobFailure, JobSource, StoredFileRef } from '../models/jobs'
import { useJobs } from '../stores/useJobs'
import { apiClient, unwrap } from '../utils/api/apiClient'
import { isApiError } from '../utils/api/ApiError'
import { downloadPdf, translatedFileName } from '../utils/api/downloadPdf'
import { errorMessage } from '../utils/api/errorMessage'
import { isSettingsProblem } from '../utils/api/isSettingsProblem'
import { queryKeys } from '../utils/api/queryKeys'
import { isAbortError } from '../utils/api/sendWithProgress'
import { uploadPdf } from '../utils/api/uploadPdf'
import { storedSession } from '../utils/storage/storedSession'
import { requestDetails } from '../utils/errorDetails'
import { shortLanguage } from '../utils/runs/documentStatus'
import { isRunSettled } from '../utils/runs/runEvents'

/** Uploads under way, by job id, so Cancel can stop them. */
const uploads = new Map<string, AbortController>()

const failureFor = (error: unknown): JobFailure => ({
  message: errorMessage(error),
  details: requestDetails(error),
  needsSettings: isSettingsProblem(error),
})

let nextBatch = 0
const jobs = () => useJobs.getState()

type SubmissionBatch = { id: string; session: string | undefined }
const canContinue = (batch: SubmissionBatch) =>
  Boolean(jobs().batches[batch.id]) && storedSession.get()?.expiresAt === batch.session

// The API shares three running slots between translation and OCR. Only a
// refusal for capacity is safe to retry. Keep the uploaded file and job id.
const requestSlot = async (
  jobId: string,
  fileId: string,
  options: RunOptions,
  batch?: SubmissionBatch,
): Promise<Run> => {
  try {
    return await unwrap(
      apiClient.POST('/files/{file_id}/runs', { params: { path: { file_id: fileId } }, body: options }),
    )
  } catch (error) {
    if (!batch || !isApiError(error) || error.code !== 'too_many_active_runs') throw error
    jobs().setNotice(jobId, 'Waiting for an available translation slot.')
    await new Promise((resolve) => window.setTimeout(resolve, Math.max(5, error.retryAfterSeconds ?? 10) * 1000))
    if (!canContinue(batch)) throw new DOMException('Queue stopped', 'AbortError')
    jobs().setNotice(jobId, null)
    return requestSlot(jobId, fileId, options, batch)
  }
}

const createRun = async (
  queryClient: QueryClient,
  jobId: string,
  fileId: string,
  options: RunOptions,
  batch?: SubmissionBatch,
): Promise<Run> => {
  const run = await requestSlot(jobId, fileId, options, batch)
  jobs().setRun(jobId, run, !isRunSettled(run))
  void queryClient.invalidateQueries({ queryKey: queryKeys.runs })
  void queryClient.invalidateQueries({ queryKey: queryKeys.files })
  return run
}

const uploadThenRun = async (
  queryClient: QueryClient,
  jobId: string,
  file: File,
  options: RunOptions,
  batch?: SubmissionBatch,
): Promise<Run> => {
  const controller = new AbortController()
  uploads.set(jobId, controller)
  jobs().setUpload(jobId, { loaded: 0, total: file.size })
  try {
    const stored = await uploadPdf(file, {
      signal: controller.signal,
      onProgress: (progress) => jobs().setUpload(jobId, progress),
    })
    jobs().setFile(jobId, stored)
    void queryClient.invalidateQueries({ queryKey: queryKeys.files })
    if (batch && !canContinue(batch)) throw new DOMException('Queue stopped', 'AbortError')
    return await createRun(queryClient, jobId, stored.id, options, batch)
  } finally {
    uploads.delete(jobId)
  }
}

/** Waits for the run. A problem goes to the toast, and gives null. */
const execute = async (work: Promise<Run>, jobId: string): Promise<Run | null> => {
  try {
    return await work
  } catch (error) {
    // Canceled while uploading: nothing reached the server, so the toast goes away.
    if (isAbortError(error)) jobs().dismiss(jobId)
    else jobs().fail(jobId, failureFor(error))
    return null
  }
}

/** Saved settings apply on retry, so a fixed credential is picked up. */
const retryOptions = (job: Job): RunOptions | null => {
  if (job.options) return job.options
  if (!job.run) return null
  return { ...job.run.options, llm: null }
}

type BatchEntry = { source: JobSource; options: RunOptions }

// Each upload and run creation must finish before the next submission starts.
const submitInOrder = async (
  entries: BatchEntry[],
  begin: (source: JobSource, options: RunOptions, batch: SubmissionBatch) => Promise<Run | null>,
) => {
  const batch = { id: String(++nextBatch), session: storedSession.get()?.expiresAt }
  jobs().setRemaining(batch.id, entries.length)
  const submit = async (index: number): Promise<void> => {
    if (!canContinue(batch)) return
    const { source, options } = entries[index]
    await begin(source, options, batch)
    if (!canContinue(batch)) return
    jobs().setRemaining(batch.id, entries.length - index - 1)
    return submit(index + 1)
  }
  try {
    await submit(0)
  } finally {
    jobs().setRemaining(batch.id, 0)
  }
}

/** Starts, retries, cancels and downloads translations shown in the toasts (PLAN.md §5.2). */
export const useJobActions = () => {
  const queryClient = useQueryClient()

  const begin = (source: JobSource, options: RunOptions, batch?: SubmissionBatch) => {
    const jobId = jobs().add({
      fileName: source.file.name,
      fileId: source.kind === 'stored' ? source.file.id : null,
      source,
      options,
    })
    const work =
      source.kind === 'upload'
        ? uploadThenRun(queryClient, jobId, source.file, options, batch)
        : createRun(queryClient, jobId, source.file.id, options, batch)
    return execute(work, jobId)
  }

  const startBatch = (entries: BatchEntry[]) => submitInOrder(entries, begin)

  const start = (source: JobSource, options: RunOptions) => void begin(source, options)

  /**
   * Starts a run of the past again with the options and models it had, or with
   * the models saved now. Its old toast makes room for the new one.
   */
  const rerun = (file: StoredFileRef, run: Run, withSavedModels = false) => {
    const old = jobs().jobs.find((job) => job.run?.id === run.id)
    if (old) jobs().dismiss(old.id)
    return begin({ kind: 'stored', file }, withSavedModels ? { ...run.options, llm: null } : run.options)
  }

  const retry = (job: Job) => {
    const options = retryOptions(job)
    if (!options) return
    jobs().restart(job.id, options)
    if (job.fileId) {
      void execute(createRun(queryClient, job.id, job.fileId, options), job.id)
      return
    }
    if (job.source?.kind === 'upload')
      void execute(uploadThenRun(queryClient, job.id, job.source.file, options), job.id)
  }

  const cancel = async (job: Job) => {
    const upload = uploads.get(job.id)
    if (upload) {
      upload.abort()
      return
    }
    if (!job.run) return
    try {
      const run = await unwrap(apiClient.POST('/runs/{run_id}/cancel', { params: { path: { run_id: job.run.id } } }))
      jobs().setRun(job.id, run)
    } catch (error) {
      // Already finished: the stream brings the final state.
      if (isApiError(error) && error.code === 'run_finished') return
      jobs().setNotice(job.id, JOB_LABELS.cancelFailed, {
        failedAction: RUN_LABELS.cancelTranslation,
        details: requestDetails(error),
      })
    }
  }

  const download = async (job: Job) => {
    if (!job.run) return
    const name = translatedFileName(job.fileName, shortLanguage(job.run.options.target_language))
    try {
      jobs().setNotice(job.id, null)
      await downloadPdf(`/runs/${encodeURIComponent(job.run.id)}/result`, name)
    } catch (error) {
      jobs().setNotice(job.id, `${JOB_LABELS.downloadFailed} ${errorMessage(error)}`, {
        failedAction: RUN_LABELS.downloadTranslation,
        details: requestDetails(error),
      })
    }
  }

  /**
   * Renders pages of a completed run again with the user's edits, followed in
   * a toast like any translation. Throws when the API refuses.
   */
  const render = async (file: PdfFile, run: Run, pages: number[] | null): Promise<Run> => {
    const updated = await unwrap(
      apiClient.POST('/runs/{run_id}/render', { params: { path: { run_id: run.id } }, body: { pages } }),
    )
    const existing = jobs().jobs.find((job) => job.run?.id === run.id)
    if (existing) jobs().setRun(existing.id, updated, true)
    else
      jobs().add({
        fileName: file.name,
        fileId: file.id,
        source: { kind: 'stored', file },
        options: null,
        run: updated,
      })
    void queryClient.invalidateQueries({ queryKey: queryKeys.runs })
    void queryClient.invalidateQueries({ queryKey: queryKeys.files })
    return updated
  }

  return { startBatch, start, rerun, retry, cancel, download, render }
}
