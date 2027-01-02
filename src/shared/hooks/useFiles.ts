import { useInfiniteQuery, useQueries, useQuery } from '@tanstack/react-query'
import type { FilePage, FileRunState, PdfFile } from '../models/api'
import { UNSORTED_FOLDER } from '../models/folders'
import { apiClient, unwrap } from '../utils/api/apiClient'
import { queryKeys, type FileQuery } from '../utils/api/queryKeys'
import { isRunSettled } from '../utils/runs/runEvents'

const PAGE_SIZE = 50
/** The API's largest page, so listing every file takes the fewest requests. */
const MAX_PAGE_SIZE = 200
/** Runs started elsewhere (another tab) show up this often while a listed file is translating. */
const ACTIVE_REFRESH_MS = 10_000

export type FileFilters = {
  /** Part of the file name, ignoring case. */
  q?: string
  /** Statuses of the file's latest run; `none` is a file without runs. */
  status?: FileRunState[]
  /** A folder's id, or `unsorted` for files in no folder. */
  folder?: string
}

const toQuery = ({ q, status, folder }: FileFilters): FileQuery => ({
  q: q?.trim() || undefined,
  status: status?.length ? status.toSorted() : undefined,
  folder_id: folder === UNSORTED_FOLDER ? undefined : folder,
  unsorted: folder === UNSORTED_FOLDER || undefined,
})

const listFiles = (
  query: FileQuery,
  limit: number,
  cursor: string | undefined,
  signal?: AbortSignal,
): Promise<FilePage> => unwrap(apiClient.GET('/files', { params: { query: { ...query, limit, cursor } }, signal }))

const hasActiveRun = (pages: FilePage[] | undefined) =>
  pages?.some((page) => page.items.some((file) => file.latest_run && !isRunSettled(file.latest_run))) ?? false

/** Files that match the filters, newest first, a page at a time, each with its latest run. */
export const useFilePages = (filters: FileFilters = {}, pageSize = PAGE_SIZE, enabled = true) => {
  const query = toQuery(filters)
  return useInfiniteQuery({
    queryKey: queryKeys.filePages(query, pageSize),
    queryFn: ({ pageParam, signal }) => listFiles(query, pageSize, pageParam, signal),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.next_cursor ?? undefined,
    enabled,
    refetchInterval: (state) => (hasActiveRun(state.state.data?.pages) ? ACTIVE_REFRESH_MS : false),
  })
}

/** Reads every file of the account, newest first. */
export const listAllFiles = async (signal: AbortSignal, filters: FileFilters = {}): Promise<PdfFile[]> => {
  const files: PdfFile[] = []
  const query = toQuery(filters)
  let cursor: string | undefined
  do {
    const page = await listFiles(query, MAX_PAGE_SIZE, cursor, signal)
    files.push(...page.items)
    cursor = page.next_cursor ?? undefined
  } while (cursor)
  return files
}

/** Every file matching the filters, newest first, each with its latest run. */
export const useAllFiles = (enabledOrFilters: boolean | FileFilters = true, filters: FileFilters = {}) => {
  const enabled = typeof enabledOrFilters === 'boolean' ? enabledOrFilters : true
  const activeFilters = typeof enabledOrFilters === 'boolean' ? filters : enabledOrFilters
  const query = toQuery(activeFilters)
  const queryKey = Object.values(query).some((value) => value !== undefined)
    ? queryKeys.searchedFiles(query)
    : queryKeys.allFiles
  return useQuery({
    queryKey,
    queryFn: ({ signal }) => listAllFiles(signal, activeFilters),
    enabled,
    refetchInterval: (query) =>
      query.state.data?.some((file) => file.latest_run && !isRunSettled(file.latest_run)) ? ACTIVE_REFRESH_MS : false,
  })
}

/** One file, by id. */
export const useFile = (fileId: string) =>
  useQuery({
    queryKey: queryKeys.file(fileId),
    queryFn: ({ signal }) =>
      unwrap(apiClient.GET('/files/{file_id}', { params: { path: { file_id: fileId } }, signal })),
  })

/** Names of these files, for activity lines. Each is fetched once and cached. */
export const useFileNames = (fileIds: string[]): Map<string, string> => {
  const unique = [...new Set(fileIds)]
  const names = useQueries({
    queries: unique.map((fileId) => ({
      queryKey: queryKeys.file(fileId),
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        unwrap(apiClient.GET('/files/{file_id}', { params: { path: { file_id: fileId } }, signal })),
      // A run of a deleted file has no name to show; don't retry it.
      retry: false,
    })),
    // Structural sharing keeps this list stable until a name arrives.
    combine: (results) => results.map((result) => result.data?.name ?? null),
  })
  return new Map(unique.flatMap((id, index) => (names[index] ? [[id, names[index]] as const] : [])))
}

/** What the account stores, and its quota. */
export const useStorageUsage = () =>
  useQuery({
    queryKey: queryKeys.storageUsage,
    queryFn: ({ signal }) => unwrap(apiClient.GET('/users/me/usage', { signal })),
  })
