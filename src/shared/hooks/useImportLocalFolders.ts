/**
 * Before the API had folders, each browser kept its own. This moves the ones
 * left in this browser into the account, once. Nothing else reads them, so this
 * file and its call in AppShell can go when no browser has any left.
 */
import { useQuery, type QueryClient } from '@tanstack/react-query'
import type { Folder } from '../models/api'
import { FOLDER_NAME_MAX_LENGTH } from '../models/folders'
import { isApiError } from '../utils/api/ApiError'
import { createFolder, isNotFound, listFolders, moveFile } from '../utils/api/folders'
import { queryKeys } from '../utils/api/queryKeys'
import { useCurrentUser } from './useCurrentUser'
import { listAllFiles } from './useFiles'

type LocalFolder = { id: string; name: string }

type LocalLibrary = {
  folders: LocalFolder[]
  /** File id → local folder id. */
  assignments: Record<string, string>
}

const keyFor = (userId: string) => `translafolio.folders.${userId}`

const isLocalFolder = (value: unknown): value is LocalFolder => {
  if (typeof value !== 'object' || value === null) return false
  const { id, name } = value as Record<string, unknown>
  return typeof id === 'string' && typeof name === 'string' && name.trim() !== ''
}

const parse = (raw: string): LocalLibrary => {
  try {
    const { folders, assignments } = JSON.parse(raw) as Partial<LocalLibrary>
    return { folders: Array.isArray(folders) ? folders.filter(isLocalFolder) : [], assignments: { ...assignments } }
  } catch {
    return { folders: [], assignments: {} }
  }
}

const read = (key: string): LocalLibrary | null => {
  try {
    const raw = localStorage.getItem(key)
    return raw === null ? null : parse(raw)
  } catch {
    // Storage can be unavailable, and then there is nothing to import.
    return null
  }
}

/** Changes what is left to import, unless another tab finished it meanwhile. */
const update = (key: string, change: (library: LocalLibrary) => LocalLibrary) => {
  const library = read(key)
  if (library) localStorage.setItem(key, JSON.stringify(change(library)))
}

const forgetFile = (fileId: string) => (library: LocalLibrary) => ({
  ...library,
  assignments: Object.fromEntries(Object.entries(library.assignments).filter(([id]) => id !== fileId)),
})

const forgetFolder = (folderId: string) => (library: LocalLibrary) => ({
  ...library,
  folders: library.folders.filter((folder) => folder.id !== folderId),
})

/** The name as the API accepts it: local names were not checked for control characters. */
const cleanName = (name: string) =>
  Array.from(name.replaceAll(/\p{Cc}+/gu, ' ').trim())
    .slice(0, FOLDER_NAME_MAX_LENGTH)
    .join('')
    .trim()

const findByName = (folders: Folder[], name: string) =>
  folders.find((folder) => folder.name.localeCompare(name, undefined, { sensitivity: 'accent' }) === 0)

const createOrFind = async (name: string, signal: AbortSignal): Promise<Folder> => {
  try {
    return await createFolder(name, signal)
  } catch (error) {
    // Another tab or device was faster.
    const taken = isApiError(error) && error.code === 'folder_name_taken'
    const existing = taken ? findByName(await listFolders(signal), name) : undefined
    if (!existing) throw error
    return existing
  }
}

const moveIfPresent = async (fileId: string, folderId: string, signal: AbortSignal) => {
  try {
    await moveFile(fileId, folderId, signal)
  } catch (error) {
    if (!isNotFound(error)) throw error
  }
}

/**
 * Takes one step at a time, and forgets each only once the API did it. So an
 * import that stops halfway goes on from there, without undoing what the user
 * changed since. A document that is already in a folder stays in it.
 */
const importFolders = async (key: string, signal: AbortSignal) => {
  const [folders, files] = await Promise.all([listFolders(signal), listAllFiles(signal)])
  const unsorted = new Set(files.filter((file) => file.folder_id === null).map((file) => file.id))

  for (let library = read(key); library?.folders[0]; library = read(key)) {
    const { folders: [local], assignments } = library
    const name = cleanName(local.name)
    let folder = findByName(folders, name)
    if (!folder) {
      folder = await createOrFind(name, signal)
      folders.push(folder)
    }
    const fileId = Object.keys(assignments).find((id) => assignments[id] === local.id)
    if (fileId === undefined) {
      update(key, forgetFolder(local.id))
      continue
    }
    if (unsorted.has(fileId)) await moveIfPresent(fileId, folder.id, signal)
    update(key, forgetFile(fileId))
  }
  localStorage.removeItem(key)
}

/** One tab at a time. Without locks (plain HTTP) two tabs repeat steps, which does no harm. */
const inOneTab = (name: string, signal: AbortSignal, work: () => Promise<void>) =>
  'locks' in navigator ? navigator.locks.request(name, { signal }, work) : work()

const importOnce = async (userId: string, queryClient: QueryClient, signal: AbortSignal) => {
  const key = keyFor(userId)
  if (!read(key)) return false
  try {
    await inOneTab(key, signal, () => importFolders(key, signal))
  } finally {
    void queryClient.invalidateQueries({ queryKey: queryKeys.folders })
    void queryClient.invalidateQueries({ queryKey: queryKeys.files })
  }
  return true
}

/**
 * Runs the import when the app opens. It is a query for what comes with one:
 * retries, one at a time, stopping at sign-out, and another try when the
 * connection is back.
 */
export const useImportLocalFolders = () => {
  const userId = useCurrentUser().data?.id ?? ''
  useQuery({
    queryKey: ['local-folders-import', userId],
    queryFn: ({ client, signal }) => importOnce(userId, client, signal),
    enabled: userId !== '',
    staleTime: Number.POSITIVE_INFINITY,
  })
}
