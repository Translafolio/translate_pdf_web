import { useNavigate, useSearch } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { FOLDER_LABELS } from '../../constants/folderLabels'
import type { Folder } from '../../models/api'
import shellStyles from '../layout/AppShell.module.css'
import IconButton from '../ui/IconButton'
import DeleteFolderDialog from './DeleteFolderDialog'
import FolderList from './FolderList'
import FolderNameDialog from './FolderNameDialog'
import styles from './folders.module.css'

type Naming = { folder: Folder | null } | null

export type FolderGroupProps = { onNavigate?: () => void }

/** The folders of the context panel: counts, unsorted, create, rename, delete. */
const FolderGroup = ({ onNavigate }: FolderGroupProps) => {
  const navigate = useNavigate()
  const openFolder = useSearch({ strict: false, select: (search) => search.folder })
  const [naming, setNaming] = useState<Naming>(null)
  const [deleting, setDeleting] = useState<Folder | null>(null)

  const showFolder = (folder: Folder) => {
    onNavigate?.()
    void navigate({ to: '/documents', search: { folder: folder.id } })
  }

  const leaveFolder = (folder: Folder) => {
    if (folder.id === openFolder) void navigate({ to: '/documents', search: {}, replace: true })
  }

  return (
    <section className={shellStyles.group} aria-label={FOLDER_LABELS.folders}>
      <h3 className={shellStyles.groupHeader}>
        {FOLDER_LABELS.folders}
        <IconButton
          size="sm"
          variant="ghost"
          className={styles.addButton}
          label={FOLDER_LABELS.newFolder}
          icon={<Plus />}
          onClick={() => setNaming({ folder: null })}
        />
      </h3>
      <FolderList onNavigate={onNavigate} onRename={(folder) => setNaming({ folder })} onDelete={setDeleting} />
      <FolderNameDialog
        open={naming !== null}
        folder={naming?.folder ?? null}
        onClose={() => setNaming(null)}
        onCreated={showFolder}
      />
      <DeleteFolderDialog folder={deleting} onClose={() => setDeleting(null)} onDeleted={leaveFolder} />
    </section>
  )
}

export default FolderGroup
