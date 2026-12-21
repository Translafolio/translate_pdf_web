import { FOLDER_LABELS } from '../../constants/folderLabels'
import { useFolders } from '../../hooks/useFolders'
import type { Folder } from '../../models/folders'
import Button from '../ui/Button'
import Dialog from '../ui/Dialog'

export type DeleteFolderDialogProps = {
  /** The folder to confirm; null keeps the dialog closed. */
  folder: Folder | null
  onClose: () => void
  onDeleted?: (folder: Folder) => void
}

/** Confirms deleting a folder. Its documents stay, unsorted. */
const DeleteFolderDialog = ({ folder, onClose, onDeleted }: DeleteFolderDialogProps) => {
  const folders = useFolders()
  const count = folder ? (folders.counts.get(folder.id) ?? 0) : 0
  return (
    <Dialog
      size="sm"
      open={folder !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title={FOLDER_LABELS.deleteTitle}
      description={folder ? FOLDER_LABELS.deleteText(folder.name, count) : undefined}
      footer={
        <>
          <Button onClick={onClose}>{FOLDER_LABELS.cancel}</Button>
          <Button
            variant="danger"
            onClick={() => {
              if (!folder) return
              folders.remove(folder.id)
              onDeleted?.(folder)
              onClose()
            }}
          >
            {FOLDER_LABELS.deleteConfirm}
          </Button>
        </>
      }
    >
      {null}
    </Dialog>
  )
}

export default DeleteFolderDialog
