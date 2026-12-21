import type { Folder, FolderLibrary } from '../../models/folders'

/**
 * Folders live in this browser only, per account, until the API has them.
 * Other tabs see changes through the `storage` event.
 */
const keyFor = (userId: string) => `translafolio.folders.${userId}`

export const EMPTY_LIBRARY: FolderLibrary = { folders: [], assignments: {} }

const isFolder = (value: unknown): value is Folder => {
  if (typeof value !== 'object' || value === null) return false
  const { id, name, createdAt } = value as Record<string, unknown>
  return typeof id === 'string' && typeof name === 'string' && typeof createdAt === 'string'
}

const parse = (raw: string | null): FolderLibrary => {
  if (!raw) return EMPTY_LIBRARY
  try {
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null) return EMPTY_LIBRARY
    const { folders, assignments } = parsed as Record<string, unknown>
    const valid = Array.isArray(folders) ? folders.filter(isFolder) : []
    const ids = new Set(valid.map((folder) => folder.id))
    const pairs = typeof assignments === 'object' && assignments !== null ? Object.entries(assignments) : []
    return {
      folders: valid,
      assignments: Object.fromEntries(pairs.filter(([, folderId]) => typeof folderId === 'string' && ids.has(folderId))),
    }
  } catch {
    return EMPTY_LIBRARY
  }
}

const listeners = new Set<() => void>()
let cached: { key: string; raw: string | null; library: FolderLibrary } | null = null

const read = (key: string) => {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export const folderStorage = {
  /** The same object until the stored text changes, as `useSyncExternalStore` needs. */
  get(userId: string): FolderLibrary {
    const key = keyFor(userId)
    const raw = read(key)
    if (cached?.key !== key || cached.raw !== raw) cached = { key, raw, library: parse(raw) }
    return cached.library
  },

  set(userId: string, library: FolderLibrary): void {
    try {
      localStorage.setItem(keyFor(userId), JSON.stringify(library))
    } catch {
      // Storage can be unavailable (private mode, quota); the change is lost.
    }
    listeners.forEach((listener) => listener())
  },

  subscribe(listener: () => void): () => void {
    listeners.add(listener)
    window.addEventListener('storage', listener)
    return () => {
      listeners.delete(listener)
      window.removeEventListener('storage', listener)
    }
  },
}
