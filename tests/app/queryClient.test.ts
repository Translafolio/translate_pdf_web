import { describe, expect, it } from 'vitest'
import { ApiError } from '@/shared/utils/api/ApiError'
import { queryClient } from '@/app/queryClient'

describe('the query client', () => {
  const retry = queryClient.getDefaultOptions().queries?.retry as (count: number, error: unknown) => boolean

  it('retries what might change, twice', () => {
    expect(retry(0, new Error('offline'))).toBe(true)
    expect(retry(1, new ApiError(503, null, null))).toBe(true)
    expect(retry(2, new Error('offline'))).toBe(false)
  })

  it('does not retry what a client error says', () => {
    expect(retry(0, new ApiError(404, null, null))).toBe(false)
  })

  it('does not retry changes', () => {
    expect(queryClient.getDefaultOptions().mutations?.retry).toBe(false)
  })
})
