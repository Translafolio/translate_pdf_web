import { describe, expect, it } from 'vitest'
import { JOB_LABELS } from '@/shared/constants/jobLabels'

describe('JOB_LABELS', () => {
  it('counts the jobs that are hidden', () => {
    expect(JOB_LABELS.showAll(3)).toBe('+3 more')
  })

  it('counts the pages done out of the pages there are', () => {
    expect(JOB_LABELS.pageCount(2, 10)).toBe('2 of 10 pages')
  })
})
