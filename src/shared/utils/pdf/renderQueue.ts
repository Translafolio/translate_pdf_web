/**
 * Page drawing goes through one queue, so pdf.js's single worker isn't asked
 * for every visible thumbnail at once: the page being read is drawn first.
 */

/** Pages drawn at the same time, across every open PDF. */
const MAX_RUNNING = 3

export const RENDER_PRIORITY = {
  /** Sheets on the reading canvas. */
  page: 0,
  /** Small previews, such as the thumbnail rail. */
  thumbnail: 1,
} as const

type Job = { priority: number; order: number; work: () => Promise<void> }

const waiting: Job[] = []
let running = 0
let submitted = 0
let startScheduled = false

const startNext = () => {
  while (running < MAX_RUNNING && waiting.length > 0) {
    waiting.sort((a, b) => a.priority - b.priority || a.order - b.order)
    const job = waiting.shift()
    if (!job) return
    running += 1
    void job.work().finally(() => {
      running -= 1
      startNext()
    })
  }
}

/** Starts after the current task, so every page asked for in one render is sorted first. */
const scheduleStart = () => {
  if (startScheduled) return
  startScheduled = true
  queueMicrotask(() => {
    startScheduled = false
    startNext()
  })
}

/**
 * Runs `work` once a slot is free, lower priorities first, then in the order
 * asked. `work` must handle its own errors. The returned function drops the
 * job if it hasn't started; a started job is stopped by its own means.
 */
export const queueRender = (priority: number, work: () => Promise<void>): (() => void) => {
  const job: Job = { priority, order: submitted, work }
  submitted += 1
  waiting.push(job)
  scheduleStart()
  return () => {
    const index = waiting.indexOf(job)
    if (index >= 0) waiting.splice(index, 1)
  }
}
