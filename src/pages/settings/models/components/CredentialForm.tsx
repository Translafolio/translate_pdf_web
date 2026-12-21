import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm, useWatch } from 'react-hook-form'
import InlineAlert from '../../../../shared/components/ui/InlineAlert'
import PasswordField from '../../../../shared/components/ui/PasswordField'
import Select from '../../../../shared/components/ui/Select'
import Switch from '../../../../shared/components/ui/Switch'
import TextField from '../../../../shared/components/ui/TextField'
import type { LlmCredential, LlmCredentialInput } from '../../../../shared/models/api'
import { MODELS_COPY } from '../constants/modelsCopy'
import { PROVIDERS } from '../constants/providers'
import {
  createCredentialFormSchema,
  credentialFormDefaults,
  toCredentialInput,
  type CredentialFormValues,
} from '../models/credentialForm'
import styles from '../ModelsSettingsPage.module.css'

export type CredentialFormProps = {
  id: string
  credential: LlmCredential | null
  onSubmit: (input: LlmCredentialInput, form: { setError: (field: keyof CredentialFormValues, message: string) => void }) => void
}

const PROVIDER_OPTIONS = PROVIDERS.map(({ value, label }) => ({ value, label }))

const keyHint = (editing: boolean, ollama: boolean) => {
  if (editing) return MODELS_COPY.apiKeyKeepHint
  return ollama ? MODELS_COPY.apiKeyOptionalHint : MODELS_COPY.apiKeyHint
}

/** Name, provider, endpoint, key and TLS of a credential (PLAN.md §5.6). Submitted by the dialog's button. */
const CredentialForm = ({ id, credential, onSubmit }: CredentialFormProps) => {
  const editing = credential !== null
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CredentialFormValues>({
    resolver: zodResolver(createCredentialFormSchema({ editing })),
    mode: 'onTouched',
    defaultValues: credentialFormDefaults(credential),
  })
  const [provider, baseUrl, verifyTls] = useWatch({ control, name: ['provider', 'baseUrl', 'verifyTls'] })
  const ollama = provider === 'ollama'
  const hasUrl = baseUrl.trim() !== ''

  const submit = (values: CredentialFormValues) =>
    onSubmit(toCredentialInput(values), { setError: (field, message) => setError(field, { message }) })

  return (
    <form id={id} className={styles.form} onSubmit={handleSubmit(submit)} noValidate>
      <TextField
        label={MODELS_COPY.name}
        hint={MODELS_COPY.nameHint}
        autoComplete="off"
        error={errors.name?.message}
        {...register('name')}
      />
      <Controller
        control={control}
        name="provider"
        render={({ field }) => (
          <Select
            label={MODELS_COPY.provider}
            options={PROVIDER_OPTIONS}
            value={field.value}
            onValueChange={(value) => field.onChange(value)}
            error={errors.provider?.message}
          />
        )}
      />
      <TextField
        label={MODELS_COPY.baseUrl}
        hint={ollama ? MODELS_COPY.baseUrlOllamaHint : MODELS_COPY.baseUrlHint}
        type="url"
        inputMode="url"
        autoComplete="off"
        spellCheck={false}
        placeholder="https://"
        error={errors.baseUrl?.message}
        {...register('baseUrl')}
      />
      <PasswordField
        label={MODELS_COPY.apiKey}
        hint={keyHint(editing, ollama)}
        autoComplete="off"
        spellCheck={false}
        error={errors.apiKey?.message}
        {...register('apiKey')}
      />
      <Controller
        control={control}
        name="verifyTls"
        render={({ field }) => (
          <Switch
            label={MODELS_COPY.verifyTls}
            description={hasUrl ? MODELS_COPY.verifyTlsHint : MODELS_COPY.verifyTlsNeedsUrl}
            checked={hasUrl ? field.value : true}
            onCheckedChange={field.onChange}
            disabled={!hasUrl}
          />
        )}
      />
      {hasUrl && !verifyTls ? (
        <InlineAlert tone="danger" title={MODELS_COPY.tlsWarningTitle}>
          {MODELS_COPY.tlsWarning}
        </InlineAlert>
      ) : null}
    </form>
  )
}

export default CredentialForm
