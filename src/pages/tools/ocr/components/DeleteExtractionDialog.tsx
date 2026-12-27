import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import Button from '../../../../shared/components/ui/Button'
import Dialog from '../../../../shared/components/ui/Dialog'
import InlineAlert from '../../../../shared/components/ui/InlineAlert'
import { errorMessage } from '../../../../shared/utils/api/errorMessage'
import { DELETE_EXTRACTION_COPY } from '../constants/ocrCopy'
import { useDeleteExtraction } from '../hooks/useDeleteExtraction'

/** A button that deletes a finished extraction, once confirmed. */
const DeleteExtractionDialog = ({ extractionId }: { extractionId: string }) => {
  const [open, setOpen] = useState(false)
  const deletion = useDeleteExtraction(extractionId)

  const changeOpen = (next: boolean) => {
    if (!next) deletion.reset()
    setOpen(next)
  }

  return (
    <Dialog
      size="sm"
      open={open}
      onOpenChange={changeOpen}
      trigger={<Button leadingIcon={<Trash2 />}>{DELETE_EXTRACTION_COPY.open}</Button>}
      title={DELETE_EXTRACTION_COPY.title}
      description={DELETE_EXTRACTION_COPY.description}
      footer={
        <>
          <Button onClick={() => changeOpen(false)}>{DELETE_EXTRACTION_COPY.cancel}</Button>
          <Button variant="danger" loading={deletion.isPending} onClick={() => deletion.mutate()}>
            {DELETE_EXTRACTION_COPY.confirm}
          </Button>
        </>
      }
    >
      {deletion.isError ? (
        <InlineAlert error={deletion.error} tone="danger" title={DELETE_EXTRACTION_COPY.failed}>
          {errorMessage(deletion.error)}
        </InlineAlert>
      ) : null}
    </Dialog>
  )
}

export default DeleteExtractionDialog
