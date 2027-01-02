import { Ellipsis, FolderOpen, Pencil, Trash2 } from 'lucide-react'
import { useState, type DragEvent, type ReactNode } from 'react'
import { FOLDER_LABELS } from '../../constants/folderLabels'
import { useMoveFile } from '../../hooks/useFolderMutations'
import { useFolders } from '../../hooks/useFolders'
import type { Folder } from '../../models/api'
import { UNSORTED_FOLDER } from '../../models/folders'
import { acceptsDraggedFile, readDraggedFiles, type DraggedFile } from '../../utils/files/fileDrag'
import { errorMessage } from '../../utils/api/errorMessage'
import { PanelLink } from '../layout/links'
import shellStyles from '../layout/shellStyles'
import Button from '../ui/Button'
import IconButton from '../ui/IconButton'
import LetterAvatar from '../ui/LetterAvatar'
import Menu from '../ui/Menu'
import PagedList from '../ui/PagedList'
import Skeleton from '../ui/Skeleton'
import styles from './folders.styles'

const SKELETON_ROWS = ['first', 'second', 'third']
const SKELETON_ROW_HEIGHT = 32

export type FolderListProps = {
  onNavigate?: () => void
  onRename: (folder: Folder) => void
  onDelete: (folder: Folder) => void
}

type DropTargetProps = {
  folderId: string | null
  children: ReactNode
  onDropFiles: (payload: DraggedFile[], folderId: string | null) => void
}

const FolderDropTarget = ({ folderId, children, onDropFiles }: DropTargetProps) => {
  const [isTarget, setIsTarget] = useState(false)
  const allowDrop = (event: DragEvent<HTMLLIElement>) => {
    if (!acceptsDraggedFile(event.dataTransfer)) return
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }
  const enter = (event: DragEvent<HTMLLIElement>) => {
    if (acceptsDraggedFile(event.dataTransfer)) setIsTarget(true)
  }
  const leave = (event: DragEvent<HTMLLIElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsTarget(false)
  }
  const drop = (event: DragEvent<HTMLLIElement>) => {
    if (!acceptsDraggedFile(event.dataTransfer)) return
    event.preventDefault()
    setIsTarget(false)
    const payload = readDraggedFiles(event.dataTransfer)
    if (payload.some((file) => file.folderId !== folderId)) onDropFiles(payload, folderId)
  }

  return (
    <li
      className={styles.folderRow}
      data-drop-target={isTarget || undefined}
      onDragEnter={enter}
      onDragOver={allowDrop}
      onDragLeave={leave}
      onDrop={drop}
    >
      {children}
    </li>
  )
}

type FolderRowProps = FolderListProps & {
  folder: Folder
  onDropFiles: DropTargetProps['onDropFiles']
}

const FolderRow = ({ folder, onNavigate, onRename, onDelete, onDropFiles }: FolderRowProps) => (
  <FolderDropTarget folderId={folder.id} onDropFiles={onDropFiles}>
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
  </FolderDropTarget>
)

/** The folders by name, then the documents in none. Also loading, failed and empty. */
const FolderList = ({ onNavigate, onRename, onDelete }: FolderListProps) => {
  const { folders, loaded, error, refetch } = useFolders()
  const move = useMoveFile()
  const onDropFiles: DropTargetProps['onDropFiles'] = (payload, folderId) => {
    move.reset()
    for (const file of payload) {
      if (file.folderId !== folderId) {
        move.mutate({ fileId: file.id, previousFolderId: file.folderId, folderId })
      }
    }
  }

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
            <Skeleton height={SKELETON_ROW_HEIGHT} radius="var(--chakra-radii-sm)" />
          </div>
        ))}
      </div>
    )
  }
  if (folders.length === 0) return <p className={shellStyles.panelNote}>{FOLDER_LABELS.empty}</p>
  return (
    <>
      {move.isError ? (
        <p className={styles.moveProblem} role="alert">
          {FOLDER_LABELS.moveFailed}: {errorMessage(move.error)}
        </p>
      ) : null}
      <PagedList items={folders} label="Folder pages">
        {(visible) => (
          <ul className={shellStyles.groupList}>
            {visible.map((folder) => (
              <FolderRow
                key={folder.id}
                folder={folder}
                onNavigate={onNavigate}
                onRename={onRename}
                onDelete={onDelete}
                onDropFiles={onDropFiles}
              />
            ))}
            <FolderDropTarget folderId={null} onDropFiles={onDropFiles}>
              <PanelLink
                to="/documents"
                search={{ folder: UNSORTED_FOLDER }}
                activeOptions={{ includeSearch: true }}
                icon={<FolderOpen />}
                onClick={onNavigate}
              >
                {FOLDER_LABELS.unsorted}
              </PanelLink>
            </FolderDropTarget>
          </ul>
        )}
      </PagedList>
    </>
  )
}

export default FolderList
