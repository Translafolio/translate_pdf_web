import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import Button from '../../../shared/components/ui/Button'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import PasswordField from '../../../shared/components/ui/PasswordField'
import Select from '../../../shared/components/ui/Select'
import Switch from '../../../shared/components/ui/Switch'
import TextField from '../../../shared/components/ui/TextField'
import { PROVIDERS, PROVIDER_BASE_URLS } from '../../../shared/constants/providers'
import type { LlmCredential, LlmCredentialInput } from '../../../shared/models/api'
import { errorMessage } from '../../../shared/utils/api/errorMessage'
import { useTestConnection } from '../hooks/useCredentials'
import { MODELS_COPY } from '../constants/modelsCopy'
import {
  createCredentialFormSchema,
  credentialFormDefaults,
  toCredentialInput,
  type CredentialFormValues,
} from '../models/credentialForm'
import styles from '../ModelsPage.module.css'

export type CredentialFormProps = {
  id: string
  credential: LlmCredential | null
  onSubmit: (input: LlmCredentialInput, form: { setError: (field: keyof CredentialFormValues, message: string) => void }, models?: string[]) => void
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
    getValues,
    setValue,
    clearErrors,
    setError,
    setFocus,
    trigger,
    formState: { errors },
  } = useForm<CredentialFormValues>({
    resolver: zodResolver(createCredentialFormSchema({ editing })),
    mode: 'onTouched',
    defaultValues: credentialFormDefaults(credential),
  })
  const [provider, baseUrl, verifyTls] = useWatch({ control, name: ['provider', 'baseUrl', 'verifyTls'] })
  const ollama = provider === 'ollama'
  const urlHint = { ollama: MODELS_COPY.baseUrlOllamaHint, custom: MODELS_COPY.baseUrlCustomHint }
  const requiresUrl = provider === 'ollama' || provider === 'custom'
  const [urlMode, setUrlMode] = useState<'locked' | 'hint' | 'editing'>('locked')
  const locked = !requiresUrl && urlMode !== 'editing'
  const showHint = () => {
    if (!requiresUrl) setUrlMode((mode) => mode === 'editing' ? mode : 'hint')
  }
  const hasUrl = baseUrl.trim() !== ''

  const connection = useTestConnection(credential)
  const testConnection = async () => {
    if (!(await trigger(['baseUrl', 'apiKey']))) return
    const values = getValues()
    const input = toCredentialInput({
      ...values,
      name: 'Connection test',
      baseUrl: values.baseUrl.trim(),
      apiKey: values.apiKey.trim(),
    })
    connection.mutate({ id: credential?.id ?? null, input })
  }

  const submit = (values: CredentialFormValues) =>
    onSubmit(
      toCredentialInput(values),
      { setError: (field, message) => setError(field, { message }) },
      requiresUrl && connection.data?.connected ? connection.data.models : undefined,
    )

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
            onValueChange={(value) => {
              connection.reset()
              setUrlMode('locked')
              setValue('baseUrl', '')
              setValue('verifyTls', true)
              setValue('apiKey', '')
              clearErrors(['baseUrl', 'apiKey'])
              field.onChange(value)
            }}
            error={errors.provider?.message}
          />
        )}
      />
      <TextField
        label={MODELS_COPY.baseUrl}
        hint={requiresUrl ? urlHint[provider] : undefined}
        className={styles.baseUrl}
        readOnly={locked}
        onFocus={showHint}
        onClick={showHint}
        {...(urlMode === 'hint' && { 'aria-describedby': `${id}-url-hint` })}
        trailing={locked && (
          <>
            {urlMode === 'hint' && (
              <span role="tooltip" id={`${id}-url-hint`} className={styles.urlHint}>
                {MODELS_COPY.baseUrlHint}
              </span>
            )}
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setUrlMode('editing')
                setFocus('baseUrl')
              }}
            >
              {MODELS_COPY.edit}
            </Button>
          </>
        )}
        type="url"
        inputMode="url"
        autoComplete="off"
        spellCheck={false}
        placeholder={PROVIDER_BASE_URLS[provider]}
        error={errors.baseUrl?.message}
        onBlurCapture={() => {
          if (locked) setUrlMode('locked')
        }}
        {...register('baseUrl', { onChange: connection.reset })}
      />
      <PasswordField
        label={MODELS_COPY.apiKey}
        hint={keyHint(editing, ollama)}
        autoComplete="off"
        spellCheck={false}
        error={errors.apiKey?.message}
        {...register('apiKey', { onChange: connection.reset })}
      />
      <Controller
        control={control}
        name="verifyTls"
        render={({ field }) => (
          <Switch
            label={MODELS_COPY.verifyTls}
            description={hasUrl ? MODELS_COPY.verifyTlsHint : MODELS_COPY.verifyTlsNeedsUrl}
            checked={hasUrl ? field.value : true}
            onCheckedChange={(checked) => {
              connection.reset()
              field.onChange(checked)
              void trigger('baseUrl')
            }}
            disabled={!hasUrl}
          />
        )}
      />
      {hasUrl && !verifyTls ? (
        <InlineAlert tone="danger" title={MODELS_COPY.tlsWarningTitle}>
          {MODELS_COPY.tlsWarning}
        </InlineAlert>
      ) : null}
      <Button loading={connection.isPending} onClick={testConnection}>
        {connection.isPending ? MODELS_COPY.testing : MODELS_COPY.testConnection}
      </Button>
      {connection.data?.connected && (
        <InlineAlert tone="success" title={MODELS_COPY.connected}>
          {requiresUrl && MODELS_COPY.modelsFound(connection.data.models.length)}
        </InlineAlert>
      )}
      {(connection.isError || connection.data?.connected === false) && (
        <InlineAlert error={connection.error} tone="danger" title={MODELS_COPY.connectionFailed}>
          {connection.isError ? errorMessage(connection.error) : MODELS_COPY.connectionHelp}
        </InlineAlert>
      )}
    </form>
  )
}

export default CredentialForm
