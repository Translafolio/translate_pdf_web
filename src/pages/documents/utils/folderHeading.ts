import { UNSORTED_FOLDER, type Folder } from '../../../shared/models/folders'
import { DOCUMENTS_COPY } from '../constants/documentsCopy'

/** The page title and description for `?folder=`, or null for the whole library. */
export const folderHeading = (folderId: string | undefined, folders: Folder[]) => {
  if (!folderId) return null
  if (folderId === UNSORTED_FOLDER) return { title: DOCUMENTS_COPY.unsortedTitle, description: DOCUMENTS_COPY.unsortedText }
  const folder = folders.find((candidate) => candidate.id === folderId)
  return {
    title: folder?.name ?? DOCUMENTS_COPY.missingFolderTitle,
    description: folder ? DOCUMENTS_COPY.folderText : DOCUMENTS_COPY.missingFolderText,
  }
}
