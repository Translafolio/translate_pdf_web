import type { Folders } from '../../../shared/hooks/useFolders'
import { UNSORTED_FOLDER } from '../../../shared/models/folders'
import { DOCUMENTS_COPY } from '../constants/documentsCopy'

/** Whether `?folder=` names a folder that the account doesn't have. */
export const isMissingFolder = (folderId: string | undefined, { folders, loaded }: Folders) =>
  Boolean(folderId) && folderId !== UNSORTED_FOLDER && loaded && !folders.some((folder) => folder.id === folderId)

/** The page title and description for `?folder=`, or null for the whole library. */
export const folderHeading = (folderId: string | undefined, folders: Folders) => {
  if (!folderId) return null
  if (folderId === UNSORTED_FOLDER) return { title: DOCUMENTS_COPY.unsortedTitle, description: DOCUMENTS_COPY.unsortedText }
  if (isMissingFolder(folderId, folders)) return { title: DOCUMENTS_COPY.folderTitle, description: undefined }
  const folder = folders.folders.find((candidate) => candidate.id === folderId)
  return { title: folder?.name ?? DOCUMENTS_COPY.folderTitle, description: DOCUMENTS_COPY.folderText }
}
