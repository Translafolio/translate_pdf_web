import { Ellipsis, FolderOpen, Pencil, Trash2 } from 'lucide-react'
import { FOLDER_LABELS } from '../../constants/folderLabels'
import { useFolders } from '../../hooks/useFolders'
import type { Folder } from '../../models/api'
import { UNSORTED_FOLDER } from '../../models/folders'
import { PanelLink } from '../layout/links'
import shellStyles from '../layout/AppShell.module.css'
import Button from '../ui/Button'
import IconButton from '../ui/IconButton'
import LetterAvatar from '../ui/LetterAvatar'
import Menu from '../ui/Menu'
import Skeleton from '../ui/Skeleton'
import styles from './folders.module.css'

const SKELETON_ROWS = ['first', 'second', 'third']
const SKELETON_ROW_HEIGHT = 32

export type FolderListProps = {
  onNavigate?: () => void
  onRename: (folder: Folder) => void
  onDelete: (folder: Folder) => void
}

type FolderRowProps = FolderListProps & { folder: Folder }

const FolderRow = ({ folder, onNavigate, onRename, onDelete }: FolderRowProps) => (
  <li className={styles.folderRow}>
    <PanelLink
      to="/documents"
      search={{ folder: folder.id }}
      activeOptions={{ includeSearch: true }}
      icon={<LetterAvatar name={folder.name} size="sm" />}
      trailing={
        <span className={styles.count} aria-hidden="true">
          {folder.file_count}
        </span>
      }
      onClick={onNavigate}
    >
      <span className={styles.folderName}>{folder.name}</span>
      <span className="visually-hidden">, {FOLDER_LABELS.count(folder.file_count)}</span>
    </PanelLink>
    <span className={styles.folderMenu}>
      <Menu
        items={[
          { id: 'rename', label: FOLDER_LABELS.rename, icon: <Pencil />, onSelect: () => onRename(folder) },
          {
            id: 'delete',
            label: FOLDER_LABELS.delete,
            icon: <Trash2 />,
            tone: 'danger',
            onSelect: () => onDelete(folder),
          },
        ]}
        trigger={
          <IconButton size="sm" variant="ghost" label={FOLDER_LABELS.actionsFor(folder.name)} icon={<Ellipsis />} />
        }
      />
    </span>
  </li>
)

/** The folders by name, then the documents in none. Also loading, failed and empty. */
const FolderList = ({ onNavigate, onRename, onDelete }: FolderListProps) => {
  const { folders, loaded, error, refetch } = useFolders()

  if (error) {
    return (
      <p className={styles.loadProblem} role="alert">
        {FOLDER_LABELS.loadFailed}
        <Button size="sm" variant="ghost" onClick={refetch}>
          {FOLDER_LABELS.retry}
        </Button>
      </p>
    )
  }
  if (!loaded) {
    return (
      <div aria-busy="true" aria-label={FOLDER_LABELS.loading}>
        {SKELETON_ROWS.map((row) => (
          <div key={row} className={styles.loadingRow}>
            <Skeleton height={SKELETON_ROW_HEIGHT} radius="var(--radius-sm)" />
          </div>
        ))}
      </div>
    )
  }
  if (folders.length === 0) return <p className={shellStyles.panelNote}>{FOLDER_LABELS.empty}</p>
  return (
    <ul className={shellStyles.groupList}>
      {folders.map((folder) => (
        <FolderRow key={folder.id} folder={folder} onNavigate={onNavigate} onRename={onRename} onDelete={onDelete} />
      ))}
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
    </ul>
  )
}

export default FolderList
