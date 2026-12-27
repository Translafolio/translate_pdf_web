import Button from '../../../shared/components/ui/Button'
import Dialog from '../../../shared/components/ui/Dialog'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import type { LlmCredential } from '../../../shared/models/api'
import { isApiError } from '../../../shared/utils/api/ApiError'
import { errorMessage } from '../../../shared/utils/api/errorMessage'
import { MODELS_COPY } from '../constants/modelsCopy'
import { useDeleteCredential } from '../hooks/useCredentials'

export type DeleteCredentialDialogProps = {
  /** The credential to confirm; null keeps the dialog closed. */
  credential: LlmCredential | null
  onClose: () => void
}

/** Confirms deleting a credential, and explains when the model settings still use it. */
const DeleteCredentialDialog = ({ credential, onClose }: DeleteCredentialDialogProps) => {
  const deletion = useDeleteCredential()
  const inUse = isApiError(deletion.error) && deletion.error.code === 'credential_in_use'

  const close = () => {
    deletion.reset()
    onClose()
  }

  return (
    <Dialog
      size="sm"
      open={credential !== null}
      // The credential prop opens it, so Radix only ever reports that it closed.
      onOpenChange={close}
      title={MODELS_COPY.deleteTitle}
      description={credential ? MODELS_COPY.deleteText(credential.name) : undefined}
      footer={
        <>
          <Button onClick={close}>{MODELS_COPY.cancel}</Button>
          <Button
            variant="danger"
            loading={deletion.isPending}
            disabled={inUse}
            // The button only exists while the dialog is open, and then there is a credential.
            onClick={() => deletion.mutate(credential as LlmCredential, { onSuccess: close })}
          >
            {MODELS_COPY.deleteConfirm}
          </Button>
        </>
      }
    >
      {deletion.isError ? (
        <InlineAlert error={deletion.error} tone={inUse ? 'warning' : 'danger'} title={MODELS_COPY.deleteFailed}>
          {inUse ? MODELS_COPY.inUse : errorMessage(deletion.error)}
        </InlineAlert>
      ) : null}
    </Dialog>
  )
}

export default DeleteCredentialDialog
