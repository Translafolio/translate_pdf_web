import { useQueries } from '@tanstack/react-query'
import type { PdfFile } from '../models/api'
import { isApiError } from '../utils/api/ApiError'
import { apiClient, unwrap } from '../utils/api/apiClient'
import { queryKeys } from '../utils/api/queryKeys'

export type FilesById = {
  /** The files that exist, in the order asked. Deleted ones are left out. */
  files: PdfFile[]
  isPending: boolean
  /** The first error other than a deleted file. */
  error: Error | null
  refetch: () => void
}

/** These files, each fetched once and cached like `useFile`. */
export const useFilesById = (fileIds: string[]): FilesById =>
  useQueries({
    queries: fileIds.map((fileId) => ({
      queryKey: queryKeys.file(fileId),
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        unwrap(apiClient.GET('/files/{file_id}', { params: { path: { file_id: fileId } }, signal })),
      retry: (count: number, error: Error) => !(isApiError(error) && error.status === 404) && count < 2,
    })),
    combine: (results) => ({
      files: results.flatMap((result) => (result.data ? [result.data] : [])),
      isPending: results.some((result) => result.isPending),
      error:
        results.find((result) => result.error && !(isApiError(result.error) && result.error.status === 404))?.error ??
        null,
      refetch: () => results.forEach((result) => void result.refetch()),
    }),
  })
