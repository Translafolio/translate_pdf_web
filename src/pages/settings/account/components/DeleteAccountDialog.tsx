import { zodResolver } from '@hookform/resolvers/zod'
import { useId } from 'react'
import { useForm } from 'react-hook-form'
import Button from '../../../../shared/components/ui/Button'
import Dialog from '../../../../shared/components/ui/Dialog'
import InlineAlert from '../../../../shared/components/ui/InlineAlert'
import PasswordField from '../../../../shared/components/ui/PasswordField'
import { PROBLEM_MESSAGES } from '../../../../shared/constants/problemMessages'
import { isApiError } from '../../../../shared/utils/api/ApiError'
import { errorMessage } from '../../../../shared/utils/api/errorMessage'
import { ACCOUNT_COPY } from '../constants/accountCopy'
import { useDeleteAccount } from '../hooks/useDeleteAccount'
import { DeleteAccountFormSchema, type DeleteAccountFormValues } from '../models/deleteAccountForm'
import styles from '../AccountSettingsPage.module.css'

export type DeleteAccountDialogProps = { open: boolean; onClose: () => void }

type DeleteAccountFormProps = { id: string; onSubmit: (password: string, onWrongPassword: () => void) => void }

const DeleteAccountForm = ({ id, onSubmit }: DeleteAccountFormProps) => {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<DeleteAccountFormValues>({
    resolver: zodResolver(DeleteAccountFormSchema),
    defaultValues: { password: '' },
  })
  const submit = ({ password }: DeleteAccountFormValues) =>
    onSubmit(password, () => setError('password', { message: PROBLEM_MESSAGES.invalid_login }, { shouldFocus: true }))

  return (
    <form id={id} className={styles.form} onSubmit={handleSubmit(submit)} noValidate>
      <PasswordField
        label={ACCOUNT_COPY.password}
        autoComplete="current-password"
        error={errors.password?.message}
        {...register('password')}
      />
    </form>
  )
}

/** Confirms deleting the account with the password (PLAN.md §5.6). */
const DeleteAccountDialog = ({ open, onClose }: DeleteAccountDialogProps) => {
  const formId = useId()
  const deletion = useDeleteAccount()
  const wrongPassword = isApiError(deletion.error) && deletion.error.code === 'invalid_login'

  const close = () => {
    deletion.reset()
    onClose()
  }

  const submit = (password: string, onWrongPassword: () => void) =>
    deletion.mutate(password, {
      onError: (error) => {
        if (isApiError(error) && error.code === 'invalid_login') onWrongPassword()
      },
    })

  return (
    <Dialog
      size="sm"
      open={open}
      // The open prop opens it, so Radix only ever reports that it closed.
      onOpenChange={close}
      title={ACCOUNT_COPY.dialogTitle}
      description={ACCOUNT_COPY.dialogText}
      footer={
        <>
          <Button onClick={close}>{ACCOUNT_COPY.cancel}</Button>
          <Button type="submit" form={formId} variant="danger" loading={deletion.isPending}>
            {ACCOUNT_COPY.confirm}
          </Button>
        </>
      }
    >
      {deletion.isError && !wrongPassword ? (
        <InlineAlert error={deletion.error} tone="danger" title={ACCOUNT_COPY.failed}>
          {errorMessage(deletion.error)}
        </InlineAlert>
      ) : null}
      {open ? <DeleteAccountForm id={formId} onSubmit={submit} /> : null}
    </Dialog>
  )
}

export default DeleteAccountDialog
