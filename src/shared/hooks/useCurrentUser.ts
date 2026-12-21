import { useQuery } from '@tanstack/react-query'
import type { User } from '../models/api'
import { apiClient, unwrap } from '../utils/api/apiClient'
import { queryKeys } from '../utils/api/queryKeys'

const getCurrentUser = (): Promise<User> => unwrap(apiClient.GET('/users/me'))

/** The signed-in account. Only used inside the signed-in app. */
export const useCurrentUser = () =>
  useQuery({ queryKey: queryKeys.currentUser, queryFn: getCurrentUser, staleTime: 5 * 60_000 })
