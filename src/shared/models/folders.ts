/** A local-only folder (PLAN.md §6.3): the API has no folders yet. */
export type Folder = { id: string; name: string; createdAt: string }

export type FolderLibrary = {
  folders: Folder[]
  /** File id → folder id. Files without an entry are unsorted. */
  assignments: Record<string, string>
}

/** `?folder=unsorted` shows files in no folder. */
export const UNSORTED_FOLDER = 'unsorted'

export const FOLDER_NAME_MAX_LENGTH = 60
