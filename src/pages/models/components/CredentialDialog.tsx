import { useId } from 'react'
import Button from '../../../shared/components/ui/Button'
import Dialog from '../../../shared/components/ui/Dialog'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import type { LlmCredential, LlmCredentialInput } from '../../../shared/models/api'
import { errorMessage } from '../../../shared/utils/api/errorMessage'
import { MODELS_COPY } from '../constants/modelsCopy'
import { useSaveCredential } from '../hooks/useCredentials'
import type { CredentialFormValues } from '../models/credentialForm'
import { credentialFieldErrors } from '../utils/credentialErrors'
import CredentialForm from './CredentialForm'

export type CredentialDialogProps = {
  open: boolean
  /** The credential to edit, or null to add one. */
  credential: LlmCredential | null
  onClose: () => void
}

/** Adds or edits a credential. The form remounts each time the dialog opens. */
const CredentialDialog = ({ open, credential, onClose }: CredentialDialogProps) => {
  const formId = useId()
  const save = useSaveCredential()
  // Errors that belong to a field show under it; others show above the form.
  const generalError = save.isError && credentialFieldErrors(save.error).length === 0

  const close = () => {
    save.reset()
    onClose()
  }

  const submit = (
    input: LlmCredentialInput,
    form: { setError: (field: keyof CredentialFormValues, message: string) => void },
    models?: string[],
  ) => {
    save.mutate(
      { id: credential?.id ?? null, input, models },
      {
        onSuccess: close,
        onError: (error) => credentialFieldErrors(error).forEach(({ field, message }) => form.setError(field, message)),
      },
    )
  }

  return (
    <Dialog
      open={open}
      // The open prop opens it, so Radix only ever reports that it closed.
      onOpenChange={close}
      title={credential ? MODELS_COPY.editTitle : MODELS_COPY.addTitle}
      footer={
        <>
          <Button onClick={close}>{MODELS_COPY.cancel}</Button>
          <Button type="submit" form={formId} variant="primary" loading={save.isPending}>
            {MODELS_COPY.save}
          </Button>
        </>
      }
    >
      {generalError ? (
        <InlineAlert error={save.error} tone="danger" title={MODELS_COPY.saveFailed}>
          {errorMessage(save.error)}
        </InlineAlert>
      ) : null}
      {open ? <CredentialForm key={credential?.id ?? 'new'} id={formId} credential={credential} onSubmit={submit} /> : null}
    </Dialog>
  )
}

export default CredentialDialog
