import { FOLDER_LABELS } from '../../constants/folderLabels'
import { useDeleteFolder } from '../../hooks/useFolderMutations'
import type { Folder } from '../../models/api'
import { errorMessage } from '../../utils/api/errorMessage'
import Button from '../ui/Button'
import Dialog from '../ui/Dialog'
import InlineAlert from '../ui/InlineAlert'

export type DeleteFolderDialogProps = {
  /** The folder to confirm; null keeps the dialog closed. */
  folder: Folder | null
  onClose: () => void
  onDeleted?: (folder: Folder) => void
}

/** Confirms deleting a folder. Its documents stay, unsorted. */
const DeleteFolderDialog = ({ folder, onClose, onDeleted }: DeleteFolderDialogProps) => {
  const deletion = useDeleteFolder()

  const close = () => {
    deletion.reset()
    onClose()
  }

  // The confirm button only exists while the dialog is open, and then there is a folder.
  const confirm = () => {
    const target = folder as Folder
    deletion.mutate(target, {
      onSuccess: () => {
        close()
        onDeleted?.(target)
      },
    })
  }

  return (
    <Dialog
      size="sm"
      open={folder !== null}
      // The folder prop opens it, so Radix only ever reports that it closed.
      onOpenChange={close}
      title={FOLDER_LABELS.deleteTitle}
      description={folder ? FOLDER_LABELS.deleteText(folder.name, folder.file_count) : undefined}
      footer={
        <>
          <Button onClick={close}>{FOLDER_LABELS.cancel}</Button>
          <Button variant="danger" loading={deletion.isPending} onClick={confirm}>
            {FOLDER_LABELS.deleteConfirm}
          </Button>
        </>
      }
    >
      {deletion.isError ? (
        <InlineAlert error={deletion.error} tone="danger" title={FOLDER_LABELS.deleteFailed}>
          {errorMessage(deletion.error)}
        </InlineAlert>
      ) : null}
    </Dialog>
  )
}

export default DeleteFolderDialog
