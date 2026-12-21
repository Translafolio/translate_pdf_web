import { useSyncExternalStore } from 'react'
import { UNSORTED_FOLDER, type Folder, type FolderLibrary } from '../models/folders'
import { EMPTY_LIBRARY, folderStorage } from '../utils/storage/folderStorage'
import { useCurrentUser } from './useCurrentUser'

const byName = (a: Folder, b: Folder) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })

const sameName = (a: string, b: string) => a.trim().localeCompare(b.trim(), undefined, { sensitivity: 'base' }) === 0

const newId = () => crypto.randomUUID()

/**
 * The account's local folders, document assignments and counts, with the
 * actions that change them (PLAN.md §4.2, Phase 7).
 */
export const useFolders = () => {
  const userId = useCurrentUser().data?.id ?? null
  const library = useSyncExternalStore(
    folderStorage.subscribe,
    () => (userId ? folderStorage.get(userId) : EMPTY_LIBRARY),
    () => EMPTY_LIBRARY,
  )

  const update = (change: (current: FolderLibrary) => FolderLibrary) => {
    if (userId) folderStorage.set(userId, change(folderStorage.get(userId)))
  }

  const counts = new Map<string, number>()
  for (const folderId of Object.values(library.assignments)) counts.set(folderId, (counts.get(folderId) ?? 0) + 1)
  const folders = library.folders.toSorted(byName)

  return {
    ready: userId !== null,
    folders,
    counts,
    folderOf: (fileId: string): Folder | null => {
      const folderId = library.assignments[fileId]
      return folders.find((folder) => folder.id === folderId) ?? null
    },
    filesIn: (folderId: string) =>
      Object.entries(library.assignments)
        .filter(([, assigned]) => assigned === folderId)
        .map(([fileId]) => fileId),
    isAssigned: (fileId: string) => fileId in library.assignments,
    nameTaken: (name: string, exceptId?: string) =>
      folders.some((folder) => folder.id !== exceptId && sameName(folder.name, name)),
    create: (name: string): Folder => {
      const folder = { id: newId(), name: name.trim(), createdAt: new Date().toISOString() }
      update((current) => ({ ...current, folders: [...current.folders, folder] }))
      return folder
    },
    rename: (folderId: string, name: string) =>
      update((current) => ({
        ...current,
        folders: current.folders.map((folder) => (folder.id === folderId ? { ...folder, name: name.trim() } : folder)),
      })),
    /** Deletes the folder; its documents become unsorted. */
    remove: (folderId: string) =>
      update((current) => ({
        folders: current.folders.filter((folder) => folder.id !== folderId),
        assignments: Object.fromEntries(Object.entries(current.assignments).filter(([, assigned]) => assigned !== folderId)),
      })),
    /** Moves a document to a folder, or out of every folder with `null` or "unsorted". */
    move: (fileId: string, folderId: string | null) =>
      update((current) => {
        const rest = Object.entries(current.assignments).filter(([assigned]) => assigned !== fileId)
        const target = folderId && folderId !== UNSORTED_FOLDER ? folderId : null
        return { ...current, assignments: Object.fromEntries(target ? [...rest, [fileId, target]] : rest) }
      }),
  }
}

export type Folders = ReturnType<typeof useFolders>
