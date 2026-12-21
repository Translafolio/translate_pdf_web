import { useNavigate } from '@tanstack/react-router'
import { Ellipsis, FolderOpen, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { FOLDER_LABELS } from '../../constants/folderLabels'
import { SHELL_LABELS } from '../../constants/shellLabels'
import { useFolders } from '../../hooks/useFolders'
import { UNSORTED_FOLDER, type Folder } from '../../models/folders'
import { PanelLink } from '../layout/links'
import shellStyles from '../layout/AppShell.module.css'
import Chip from '../ui/Chip'
import IconButton from '../ui/IconButton'
import LetterAvatar from '../ui/LetterAvatar'
import Menu from '../ui/Menu'
import DeleteFolderDialog from './DeleteFolderDialog'
import FolderNameDialog from './FolderNameDialog'
import styles from './folders.module.css'

type Naming = { folder: Folder | null } | null

export type FolderGroupProps = { onNavigate?: () => void }

/** The local folder list of the context panel: counts, unsorted, create, rename, delete. */
const FolderGroup = ({ onNavigate }: FolderGroupProps) => {
  const folders = useFolders()
  const navigate = useNavigate()
  const [naming, setNaming] = useState<Naming>(null)
  const [deleting, setDeleting] = useState<Folder | null>(null)

  return (
    <section className={shellStyles.group} aria-label={FOLDER_LABELS.folders}>
      <h3 className={shellStyles.groupHeader}>
        {FOLDER_LABELS.folders}
        <Chip tone="info" size="sm">
          {SHELL_LABELS.preview}
        </Chip>
        <IconButton
          size="sm"
          variant="ghost"
          className={styles.addButton}
          label={FOLDER_LABELS.newFolder}
          icon={<Plus />}
          onClick={() => setNaming({ folder: null })}
        />
      </h3>
      <ul className={shellStyles.groupList}>
        {folders.folders.map((folder) => (
          <li key={folder.id} className={styles.folderRow}>
            <PanelLink
              to="/documents"
              search={{ folder: folder.id }}
              activeOptions={{ includeSearch: true }}
              icon={<LetterAvatar name={folder.name} size="sm" />}
              trailing={<span className={styles.count}>{folders.counts.get(folder.id) ?? 0}</span>}
              onClick={onNavigate}
            >
              <span className={styles.folderName}>{folder.name}</span>
              <span className="visually-hidden">, {FOLDER_LABELS.count(folders.counts.get(folder.id) ?? 0)}</span>
            </PanelLink>
            <span className={styles.folderMenu}>
              <Menu
                items={[
                  { id: 'rename', label: FOLDER_LABELS.rename, icon: <Pencil />, onSelect: () => setNaming({ folder }) },
                  { id: 'delete', label: FOLDER_LABELS.delete, icon: <Trash2 />, tone: 'danger', onSelect: () => setDeleting(folder) },
                ]}
                trigger={<IconButton size="sm" variant="ghost" label={FOLDER_LABELS.actionsFor(folder.name)} icon={<Ellipsis />} />}
              />
            </span>
          </li>
        ))}
        {folders.folders.length > 0 ? (
          <li>
            <PanelLink
              to="/documents"
              search={{ folder: UNSORTED_FOLDER }}
              activeOptions={{ includeSearch: true }}
              icon={<FolderOpen />}
              onClick={onNavigate}
            >
              {FOLDER_LABELS.unsorted}
            </PanelLink>
          </li>
        ) : (
          <li>
            <p className={shellStyles.panelNote}>{FOLDER_LABELS.empty}</p>
          </li>
        )}
      </ul>
      <FolderNameDialog
        open={naming !== null}
        folder={naming?.folder ?? null}
        onClose={() => setNaming(null)}
        onCreated={(folder) => {
          onNavigate?.()
          void navigate({ to: '/documents', search: { folder: folder.id } })
        }}
      />
      <DeleteFolderDialog
        folder={deleting}
        onClose={() => setDeleting(null)}
        onDeleted={() => void navigate({ to: '/documents', search: {}, replace: true })}
      />
    </section>
  )
}

export default FolderGroup
