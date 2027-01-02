import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithRouter } from '@support/renderWithRouter'
import { JOB_LABELS } from '@/shared/constants/jobLabels'
import type { Job } from '@/shared/models/jobs'
import type { Run } from '@/shared/models/api'
import { useJobs } from '@/shared/stores/useJobs'
import JobToasts from '@/shared/components/jobs/JobToasts'

// Added to the store, then read back, so the toasts act on real jobs.
const addJob = (changes: Partial<Job> & { run?: Run | null } = {}) => {
  const { run, fileName, fileId, options, source } = {
    run: null,
    fileName: 'book.pdf',
    fileId: 'file-1',
    options: null,
    source: null,
    ...changes,
  }
  const id = useJobs.getState().add({ fileName, fileId, source, options, run })
  useJobs.setState((state) => ({
    jobs: state.jobs.map((job) => (job.id === id ? { ...job, ...changes, id, run } : job)),
  }))
  return useJobs.getState().jobs.find((job) => job.id === id) as Job
}

beforeEach(() => useJobs.getState().reset())

afterEach(() => vi.useRealTimers())

describe('JobToasts', () => {
  const addMany = (count: number) =>
    Array.from({ length: count }, (_, index) => addJob({ fileName: `book-${index}.pdf` }))
  const names = () => screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)

  it('shows every toast of a short stack, with what screen readers hear', async () => {
    addMany(2)
    await renderWithRouter(<JobToasts />)
    expect(names()).toEqual(['book-0.pdf', 'book-1.pdf'])
    expect(screen.queryByRole('button', { name: /more/ })).not.toBeInTheDocument()
    expect(screen.getByRole('region', { name: JOB_LABELS.region })).toBeInTheDocument()
  })

  it('keeps the newest three, and shows all of them on request', async () => {
    addMany(5)
    await renderWithRouter(<JobToasts />)
    expect(names()).toEqual(['book-2.pdf', 'book-3.pdf', 'book-4.pdf'])
    await userEvent.click(screen.getByRole('button', { name: JOB_LABELS.showAll(2) }))
    expect(names()).toHaveLength(5)
    await userEvent.click(screen.getByRole('button', { name: JOB_LABELS.showFewer }))
    expect(names()).toHaveLength(3)
  })

  it('has no button once few enough are left', async () => {
    addMany(4)
    await renderWithRouter(<JobToasts />)
    await userEvent.click(screen.getByRole('button', { name: JOB_LABELS.showAll(1) }))
    act(() => useJobs.getState().dismiss(useJobs.getState().jobs[0].id))
    expect(screen.queryByRole('button', { name: /more|fewer/i })).not.toBeInTheDocument()
  })

  it('shows a collapsed job as a pill', () => {
    addJob({ collapsed: true })
    render(<JobToasts />)
    expect(screen.getByRole('button', { name: new RegExp(JOB_LABELS.expand) })).toBeInTheDocument()
    expect(screen.queryByRole('heading')).not.toBeInTheDocument()
  })
})
it('cancels the waiting files across batches without clearing active jobs', async () => {
  useJobs.getState().setRemaining('a', 2)
  useJobs.getState().setRemaining('b', 1)
  addJob()
  await renderWithRouter(<JobToasts />)
  await userEvent.click(screen.getByText('Cancel waiting translations (3)'))
  expect(screen.queryByText(/Cancel waiting/)).toBeNull()
  expect(useJobs.getState().jobs).toHaveLength(1)
})
