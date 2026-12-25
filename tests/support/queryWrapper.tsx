import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { vi } from 'vitest'
import { apiClient } from '@/shared/utils/api/apiClient'

/** A fresh client that never retries and never keeps results, with a wrapper for renderHook. */
export const createQueryWrapper = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { retry: false } } })
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  return { queryClient, wrapper }
}

/** What `apiClient.GET` and friends give, for `unwrap`. */
export const apiOk = <T,>(data: T) => Promise.resolve({ data, response: new Response(null, { status: 200 }) })
export type FailureDetails = { errors?: { field: string; message: string }[]; retryAfter?: number }
export const apiFailed = (status: number, code = 'internal_error', { errors, retryAfter }: FailureDetails = {}) =>
  Promise.resolve({
    error: { code, status, title: 'x', errors },
    response: new Response(null, { status, headers: retryAfter === undefined ? {} : { 'Retry-After': String(retryAfter) } }),
  })

/** What a test reads from a call to the API client. */
export type ApiInit = { params: { path: Record<string, string>; query: Record<string, unknown> }; body: unknown; signal?: AbortSignal }
type ApiCall = (path: string, init: ApiInit) => Promise<unknown>

/** The client is typed per path, so a spy on it takes any path and request. */
export const spyApi = (method: 'GET' | 'POST' | 'PUT' | 'DELETE') =>
  vi.spyOn(apiClient as unknown as Record<typeof method, ApiCall>, method)
