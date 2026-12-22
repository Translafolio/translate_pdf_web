import { useQuery } from '@tanstack/react-query'
import { apiClient, unwrap } from '../../../shared/utils/api/apiClient'
import { queryKeys } from '../../../shared/utils/api/queryKeys'

/** Tokens the account's models used in the last days, by step and model, most first. */
export const useTokenUsage = (days: number) =>
  useQuery({
    queryKey: queryKeys.recentTokenUsage(days),
    queryFn: ({ signal }) => unwrap(apiClient.GET('/users/me/token-usage', { params: { query: { days } }, signal })),
  })
