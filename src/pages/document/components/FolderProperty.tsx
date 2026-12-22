import { Link } from '@tanstack/react-router'
import LetterAvatar from '../../../shared/components/ui/LetterAvatar'
import type { Folder, PdfFile } from '../../../shared/models/api'
import { useMoveToFolder } from '../../../shared/stores/useMoveToFolder'
import { OVERVIEW_COPY } from '../constants/overviewCopy'
import styles from '../DocumentOverviewPage.module.css'

export type FolderPropertyProps = {
  file: PdfFile
  /** Null when it is in none, or when the folders are not loaded. */
  folder: Folder | null
}

/** The document's folder, with a way to move it. */
const FolderProperty = ({ file, folder }: FolderPropertyProps) => {
  const showMove = useMoveToFolder((state) => state.show)
  return (
    <span className={styles.folderProperty}>
      {folder ? (
        <Link to="/documents" search={{ folder: folder.id }} className={styles.folderLink}>
          <LetterAvatar name={folder.name} size="sm" />
          {folder.name}
        </Link>
      ) : (
        <span>{file.folder_id ? OVERVIEW_COPY.none : OVERVIEW_COPY.noFolder}</span>
      )}
      <button type="button" className={styles.linkButton} onClick={() => showMove(file)}>
        {OVERVIEW_COPY.move}
      </button>
    </span>
  )
}

export default FolderProperty
