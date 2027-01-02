import { create } from 'zustand'
import type { PdfFile, Run, RunOptions } from '../models/api'
import type { Job, JobFailure, JobSource } from '../models/jobs'
import { jobAnnouncement } from '../utils/jobs/jobStage'
import { isRunSettled } from '../utils/runs/runEvents'

type NewJob = {
  fileName: string
  fileId: string | null
  source: JobSource | null
  options: RunOptions | null
  run?: Run | null
}

type JobsState = {
  batches: Record<string, number>
  setRemaining: (batch: string, remaining: number) => void
  stopPending: () => void
  /** Oldest first. */
  jobs: Job[]
  /** What screen readers hear: only step changes and end states (PLAN.md §5.2). */
  announcement: string
  add: (job: NewJob) => string
  setUpload: (id: string, upload: Job['upload']) => void
  setFile: (id: string, file: PdfFile) => void
  /** `follow` starts following the run live; omitted, it is left as it was. */
  setRun: (id: string, run: Run, follow?: boolean) => void
  stopFollowing: (id: string) => void
  fail: (id: string, failure: JobFailure) => void
  setNotice: (id: string, notice: string | null, noticeDetails?: Job['noticeDetails']) => void
  /** Clears the failure and progress, to start the job again. */
  restart: (id: string, options: RunOptions | null) => void
  toggleCollapsed: (id: string) => void
  dismiss: (id: string) => void
  reset: () => void
}

let nextId = 0
const newJobId = () => {
  nextId += 1
  return `job-${nextId}`
}

const updateJob = (jobs: Job[], id: string, update: (job: Job) => Job) =>
  jobs.map((job) => (job.id === id ? update(job) : job))

/** Recomputes the announcement when the job's spoken state changed. */
const withAnnouncement = (state: JobsState, jobs: Job[], id: string) => {
  const before = state.jobs.find((job) => job.id === id)
  const after = jobs.find((job) => job.id === id)
  const previous = before ? jobAnnouncement(before) : ''
  const next = after ? jobAnnouncement(after) : ''
  return { jobs, announcement: next && next !== previous ? next : state.announcement }
}

/** Translations the user started in this tab, shown as bottom-right toasts. */
export const useJobs = create<JobsState>()((set) => ({
  jobs: [],
  batches: {},
  setRemaining: (batch, remaining) =>
    set((state) => {
      const batches = { ...state.batches }
      if (remaining > 0) batches[batch] = remaining
      else delete batches[batch]
      return { batches }
    }),
  stopPending: () => set({ batches: {} }),
  announcement: '',

  add: (job) => {
    const id = newJobId()
    set((state) => {
      const created: Job = {
        id,
        fileName: job.fileName,
        fileId: job.fileId,
        source: job.source,
        options: job.options,
        upload: null,
        run: job.run ?? null,
        following: job.run ? !isRunSettled(job.run) : false,
        failure: null,
        notice: null,
        collapsed: false,
      }
      return withAnnouncement(state, [...state.jobs, created], id)
    })
    return id
  },

  setUpload: (id, upload) => set((state) => ({ jobs: updateJob(state.jobs, id, (job) => ({ ...job, upload })) })),

  setFile: (id, file) =>
    set((state) =>
      withAnnouncement(
        state,
        updateJob(state.jobs, id, (job) => ({ ...job, upload: null, fileId: file.id, fileName: file.name })),
        id,
      ),
    ),

  setRun: (id, run, follow) =>
    set((state) =>
      withAnnouncement(
        state,
        updateJob(state.jobs, id, (job) => ({
          ...job,
          run,
          fileId: run.file_id,
          following: follow ?? job.following,
        })),
        id,
      ),
    ),

  stopFollowing: (id) => set((state) => ({ jobs: updateJob(state.jobs, id, (job) => ({ ...job, following: false })) })),

  fail: (id, failure) =>
    set((state) =>
      withAnnouncement(
        state,
        updateJob(state.jobs, id, (job) => ({ ...job, upload: null, failure })),
        id,
      ),
    ),

  setNotice: (id, notice, noticeDetails) =>
    set((state) => ({ jobs: updateJob(state.jobs, id, (job) => ({ ...job, notice, noticeDetails })) })),

  restart: (id, options) =>
    set((state) =>
      withAnnouncement(
        state,
        updateJob(state.jobs, id, (job) => ({
          ...job,
          options,
          run: null,
          following: false,
          failure: null,
          notice: null,
          noticeDetails: undefined,
          upload: null,
          collapsed: false,
        })),
        id,
      ),
    ),

  toggleCollapsed: (id) =>
    set((state) => ({ jobs: updateJob(state.jobs, id, (job) => ({ ...job, collapsed: !job.collapsed })) })),

  dismiss: (id) => set((state) => ({ jobs: state.jobs.filter((job) => job.id !== id) })),

  reset: () => set({ jobs: [], batches: {}, announcement: '' }),
}))
