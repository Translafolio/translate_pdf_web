import { renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiFailed, apiOk, createQueryWrapper } from '@support/queryWrapper'
import { apiClient } from '@/shared/utils/api/apiClient'
import { useLanguages, useLlmSettings } from '@/shared/hooks/useTranslateReferenceData'

afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

// The client is typed per path, so a spy takes any call shape here.
const spy = (method: 'GET' | 'POST' | 'PUT' | 'DELETE', result: Promise<unknown>) =>
  vi.spyOn(apiClient, method as 'GET').mockReturnValue(result as never)

describe('reference data', () => {
  it('lists the languages by name', async () => {
    spy('GET', apiOk([{ name: 'Spanish' }, { name: 'English' }]))
    const { wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useLanguages(), { wrapper })
    await waitFor(() => expect(result.current.data?.map((l) => l.name)).toEqual(['English', 'Spanish']))
  })

  it('reads the model settings, or null when none are saved', async () => {
    const get = spy('GET', apiOk({ default: {} }))
    const { wrapper } = createQueryWrapper()
    const saved = renderHook(() => useLlmSettings(), { wrapper })
    await waitFor(() => expect(saved.result.current.data).toEqual({ default: {} }))

    get.mockReturnValue(apiFailed(404, 'not_found') as never)
    const none = renderHook(() => useLlmSettings(), { wrapper: createQueryWrapper().wrapper })
    await waitFor(() => expect(none.result.current.data).toBeNull())
  })

  it('fails on any other error', async () => {
    spy('GET', apiFailed(500))
    const { result } = renderHook(() => useLlmSettings(), { wrapper: createQueryWrapper().wrapper })
    await waitFor(() => expect(result.current.isError).toBe(true))
  })
})
