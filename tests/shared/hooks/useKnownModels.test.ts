import { renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createQueryWrapper, apiOk } from '@support/queryWrapper'
import { apiClient } from '@/shared/utils/api/apiClient'
import { useKnownModels } from '@/shared/hooks/useKnownModels'

afterEach(() => vi.restoreAllMocks())

// The client is typed per path, so a spy takes any call shape here.
const spy = (method: 'GET' | 'POST' | 'DELETE', result: Promise<unknown>) =>
  vi.spyOn(apiClient, method as 'GET').mockReturnValue(result as never)

describe('useKnownModels', () => {
  it('asks for the models of a provider', async () => {
    const get = spy('GET', apiOk(['gpt-x']))
    const { wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useKnownModels('openai'), { wrapper })
    await waitFor(() => expect(result.current.data).toEqual(['gpt-x']))
    expect(get.mock.calls[0][1]).toMatchObject({ params: { query: { provider: 'openai' } } })
  })

  it('asks for nothing without a provider', () => {
    const get = spy('GET', apiOk([]))
    const { wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useKnownModels(null), { wrapper })
    expect(result.current.fetchStatus).toBe('idle')
    expect(get).not.toHaveBeenCalled()
  })
})
