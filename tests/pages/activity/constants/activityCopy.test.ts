import { describe, expect, it } from 'vitest'
import { ACTIVITY_COPY } from '@/pages/activity/constants/activityCopy'

describe('ACTIVITY_COPY', () => {
  it('describes partial history and empty token usage periods', () => {
    expect(ACTIVITY_COPY.partial(12)).toBe("Showing the newest 12 runs; older runs in this period aren't counted.")
    expect(ACTIVITY_COPY.tokenEmpty(30)).toBe('No model was used in the last 30 days')
  })
})
