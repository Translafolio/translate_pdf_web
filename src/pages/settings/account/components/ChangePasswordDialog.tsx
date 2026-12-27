import { zodResolver } from '@hookform/resolvers/zod'
import { useId } from 'react'
import { useForm } from 'react-hook-form'
import Button from '../../../../shared/components/ui/Button'
import Dialog from '../../../../shared/components/ui/Dialog'
import InlineAlert from '../../../../shared/components/ui/InlineAlert'
import PasswordField from '../../../../shared/components/ui/PasswordField'
import { isApiError } from '../../../../shared/utils/api/ApiError'
import { errorMessage } from '../../../../shared/utils/api/errorMessage'
import { ACCOUNT_COPY, PASSWORD_ERRORS } from '../constants/accountCopy'
import { useChangePassword } from '../hooks/useChangePassword'
import { ChangePasswordFormSchema, type ChangePasswordFormValues } from '../models/changePasswordForm'
import styles from '../AccountSettingsPage.module.css'

export type ChangePasswordDialogProps = { open: boolean; onClose: () => void; onChanged: () => void }

type ChangePasswordFormProps = {
  id: string
  onSubmit: (values: ChangePasswordFormValues, onWrongPassword: () => void) => void
}

const ChangePasswordForm = ({ id, onSubmit }: ChangePasswordFormProps) => {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(ChangePasswordFormSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  })
  const submit = (values: ChangePasswordFormValues) =>
    onSubmit(values, () =>
      setError('currentPassword', { message: PASSWORD_ERRORS.wrongPassword }, { shouldFocus: true }),
    )

  return (
    <form id={id} className={styles.form} onSubmit={handleSubmit(submit)} noValidate>
      <PasswordField
        label={ACCOUNT_COPY.currentPassword}
        autoComplete="current-password"
        error={errors.currentPassword?.message}
        {...register('currentPassword')}
      />
      <PasswordField
        label={ACCOUNT_COPY.newPassword}
        hint={ACCOUNT_COPY.newPasswordHint}
        autoComplete="new-password"
        error={errors.newPassword?.message}
        {...register('newPassword')}
      />
      <PasswordField
        label={ACCOUNT_COPY.confirmPassword}
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register('confirmPassword')}
      />
    </form>
  )
}

/** Asks for the current password and, twice, for the new one. */
const ChangePasswordDialog = ({ open, onClose, onChanged }: ChangePasswordDialogProps) => {
  const formId = useId()
  const change = useChangePassword()
  const wrongPassword = isApiError(change.error) && change.error.code === 'invalid_login'

  const close = () => {
    change.reset()
    onClose()
  }

  const submit = (values: ChangePasswordFormValues, onWrongPassword: () => void) =>
    change.mutate(values, {
      onSuccess: () => {
        onChanged()
        close()
      },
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
      title={ACCOUNT_COPY.passwordTitle}
      description={ACCOUNT_COPY.passwordDialogText}
      footer={
        <>
          <Button onClick={close}>{ACCOUNT_COPY.cancel}</Button>
          <Button type="submit" form={formId} variant="primary" loading={change.isPending}>
            {ACCOUNT_COPY.passwordConfirm}
          </Button>
        </>
      }
    >
      {change.isError && !wrongPassword ? (
        <InlineAlert error={change.error} tone="danger" title={ACCOUNT_COPY.passwordFailed}>
          {errorMessage(change.error)}
        </InlineAlert>
      ) : null}
      {open ? <ChangePasswordForm id={formId} onSubmit={submit} /> : null}
    </Dialog>
  )
}

export default ChangePasswordDialog
