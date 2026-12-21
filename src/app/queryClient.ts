import { QueryClient } from '@tanstack/react-query'
import { isApiError } from '../shared/utils/api/ApiError'

const MAX_RETRIES = 2

/** Client errors (4xx) won't change on retry; network and 5xx errors might. */
const shouldRetry = (failureCount: number, error: unknown) => {
  if (isApiError(error) && error.status < 500) return false
  return failureCount < MAX_RETRIES
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: shouldRetry, staleTime: 30_000, refetchOnWindowFocus: false },
    mutations: { retry: false },
  },
})
