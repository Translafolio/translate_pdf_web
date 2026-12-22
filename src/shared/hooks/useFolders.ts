import { useQuery } from '@tanstack/react-query'
import { listFolders } from '../utils/api/folders'
import { queryKeys } from '../utils/api/queryKeys'

/** The account's folders, by name, with how many documents each holds. */
export const useFolders = (enabled = true) => {
  const { data, error, refetch } = useQuery({
    queryKey: queryKeys.folders,
    queryFn: ({ signal }) => listFolders(signal),
    enabled,
    // Another tab or device may have changed them.
    refetchOnWindowFocus: true,
  })
  return {
    folders: data ?? [],
    /** False until the list arrived once, so a missing folder can be told from an unknown one. */
    loaded: data !== undefined,
    /** Why there is no list. A failed refresh keeps the last one. */
    error: data ? null : error,
    refetch: () => void refetch(),
  }
}

export type Folders = ReturnType<typeof useFolders>
