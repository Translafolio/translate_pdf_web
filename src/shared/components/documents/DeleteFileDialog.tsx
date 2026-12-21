import { DELETE_LABELS } from '../../constants/documentLabels'
import { useDeleteFile } from '../../hooks/useFileActions'
import type { PdfFile } from '../../models/api'
import { errorMessage } from '../../utils/api/errorMessage'
import Button from '../ui/Button'
import Dialog from '../ui/Dialog'
import InlineAlert from '../ui/InlineAlert'

export type DeleteFileDialogProps = {
  /** The file to confirm; null keeps the dialog closed. */
  file: PdfFile | null
  onClose: () => void
  onDeleted?: () => void
}

/** Confirms deleting a file and its translations. */
const DeleteFileDialog = ({ file, onClose, onDeleted }: DeleteFileDialogProps) => {
  const deletion = useDeleteFile()

  const close = () => {
    deletion.reset()
    onClose()
  }

  const confirm = () => {
    if (!file) return
    deletion.mutate(file, {
      onSuccess: () => {
        close()
        onDeleted?.()
      },
    })
  }

  return (
    <Dialog
      size="sm"
      open={file !== null}
      onOpenChange={(open) => {
        if (!open) close()
      }}
      title={DELETE_LABELS.title}
      description={file ? DELETE_LABELS.description(file.name) : undefined}
      footer={
        <>
          <Button onClick={close}>{DELETE_LABELS.cancel}</Button>
          <Button variant="danger" loading={deletion.isPending} onClick={confirm}>
            {DELETE_LABELS.confirm}
          </Button>
        </>
      }
    >
      {deletion.isError ? (
        <InlineAlert tone="danger" title={DELETE_LABELS.failed}>
          {errorMessage(deletion.error)}
        </InlineAlert>
      ) : null}
    </Dialog>
  )
}

export default DeleteFileDialog
