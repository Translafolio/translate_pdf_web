import { describe, expect, it } from 'vitest'
import { totalDownload } from '@/pages/workspace/utils/totalDownload'

describe('totalDownload', () => {
  it('is nothing when none is running', () => {
    expect(totalDownload([])).toBeNull()
    expect(totalDownload([null, null])).toBeNull()
  })

  it('is the download itself when one is running', () => {
    expect(totalDownload([null, { loaded: 5, total: 10 }])).toEqual({ loaded: 5, total: 10 })
  })

  it('adds the downloads that are running', () => {
    expect(totalDownload([{ loaded: 5, total: 10 }, null, { loaded: 1, total: 20 }])).toEqual({ loaded: 6, total: 30 })
  })

  it('does not know the total until each one does', () => {
    expect(totalDownload([{ loaded: 5, total: null }, { loaded: 1, total: 20 }])).toEqual({ loaded: 6, total: null })
    expect(totalDownload([{ loaded: 1, total: 20 }, { loaded: 5, total: null }])).toEqual({ loaded: 6, total: null })
  })
})
