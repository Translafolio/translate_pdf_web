import { describe, expect, it } from 'vitest'
import { makeStorageUsage, MB } from '@support/factories'
import { storageGroups, storageWarnings } from '@/pages/dashboard/utils/storage'

describe('storageGroups', () => {
  it('splits the used space, counting edited PDFs as translated', () => {
    expect(storageGroups(makeStorageUsage())).toEqual([
      { id: 'translated', bytes: 5 * MB },
      { id: 'inProgress', bytes: 1 * MB },
      { id: 'original', bytes: 3 * MB },
      { id: 'extracted', bytes: 1 * MB },
    ])
  })

  it('never has an original of less than nothing', () => {
    expect(storageGroups(makeStorageUsage({ used_bytes: 0 })).find((group) => group.id === 'original')?.bytes).toBe(0)
  })
})

describe('storageWarnings', () => {
  it('warns at 90% of either limit', () => {
    expect(storageWarnings(makeStorageUsage())).toEqual({ bytes: false, files: false })
    expect(storageWarnings(makeStorageUsage({ used_bytes: 90 * MB, file_count: 90 }))).toEqual({ bytes: true, files: true })
  })
})
