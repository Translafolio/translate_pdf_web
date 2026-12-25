import { renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { makeTokenUsage } from '@support/factories'
import { apiOk, createQueryWrapper, spyApi } from '@support/queryWrapper'
import { useTokenUsage } from '@/pages/activity/hooks/useTokenUsage'

describe('useTokenUsage', () => {
  it('reads the tokens used in the last days', async () => {
    const get = spyApi('GET').mockReturnValue(apiOk([makeTokenUsage()]))
    const { result } = renderHook(() => useTokenUsage(30), { wrapper: createQueryWrapper().wrapper })
    await waitFor(() => expect(result.current.data).toEqual([makeTokenUsage()]))
    expect(get).toHaveBeenCalledWith('/users/me/token-usage', expect.objectContaining({ params: { query: { days: 30 } } }))
  })
})
