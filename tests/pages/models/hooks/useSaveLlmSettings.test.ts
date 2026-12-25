import { act, renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useSaveLlmSettings } from '@/pages/models/hooks/useSaveLlmSettings'
import { queryKeys } from '@/shared/utils/api/queryKeys'
import { makeLlmSettings } from '@support/factories'
import { apiFailed, apiOk, createQueryWrapper, spyApi } from '@support/queryWrapper'

describe('useSaveLlmSettings', () => {
  it('replaces the settings, and keeps the saved ones in the cache', async () => {
    const saved = makeLlmSettings()
    const put = spyApi('PUT').mockReturnValue(apiOk(saved))
    const { wrapper, queryClient } = createQueryWrapper()
    const { result } = renderHook(() => useSaveLlmSettings(), { wrapper })
    await act(() => result.current.mutateAsync(saved))
    expect(put).toHaveBeenCalledWith('/llm-settings', { body: saved })
    expect(queryClient.getQueryData(queryKeys.llmSettings)).toEqual(saved)
  })

  it('reports a failure, leaving the cache alone', async () => {
    spyApi('PUT').mockReturnValue(apiFailed(500))
    const { wrapper, queryClient } = createQueryWrapper()
    const { result } = renderHook(() => useSaveLlmSettings(), { wrapper })
    act(() => result.current.mutate(makeLlmSettings()))
    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(queryClient.getQueryData(queryKeys.llmSettings)).toBeUndefined()
  })
})
