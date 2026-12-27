import { zodResolver } from '@hookform/resolvers/zod'
import { CircleCheck } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import Button from '../../../shared/components/ui/Button'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import { credentialProvider, providerLabel } from '../../../shared/constants/providers'
import type { LlmCredential, LlmSettings } from '../../../shared/models/api'
import { errorMessage } from '../../../shared/utils/api/errorMessage'
import { MODELS_COPY } from '../constants/modelsCopy'
import { useSaveLlmSettings } from '../hooks/useSaveLlmSettings'
import {
  ROUTING_STEPS,
  RoutingFormSchema,
  routingFormDefaults,
  toLlmSettings,
  type RoutingFormValues,
} from '../models/routingForm'
import { routingFieldErrors, routingGeneralError } from '../utils/routingErrors'
import styles from '../ModelsPage.module.css'
import RoutingRow from './RoutingRow'

export type ModelRoutingFormProps = {
  settings: LlmSettings | null
  credentials: LlmCredential[]
}

/** Default, Translation, OCR, Layout and Font selection models (`PUT /llm-settings`). */
const ModelRoutingForm = ({ settings, credentials }: ModelRoutingFormProps) => {
  const save = useSaveLlmSettings()
  const {
    register,
    control,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isDirty },
  } = useForm<RoutingFormValues>({
    resolver: zodResolver(RoutingFormSchema),
    mode: 'onTouched',
    defaultValues: routingFormDefaults(settings, credentials[0].id),
  })
  const byId = new Map(credentials.map((credential) => [credential.id, credential]))
  const ocrUsesDefault = useWatch({ control, name: 'ocr.useDefault' })
  const credentialOptions = credentials.map((credential) => ({
    value: credential.id,
    label: `${credential.name} · ${providerLabel(credentialProvider(credential))}`,
  }))
  const fieldErrors = save.isError ? routingFieldErrors(save.error) : []
  const generalError = save.isError && fieldErrors.length === 0

  const submit = (values: RoutingFormValues) =>
    save.mutate(toLlmSettings(values), {
      // Keep the inputs attached: the React Compiler keeps their ref callbacks.
      onSuccess: () => reset(values, { keepFieldsRef: true }),
      onError: (error) => routingFieldErrors(error).forEach(({ field, message }) => setError(field, { message })),
    })

  return (
    <form className={styles.routing} onSubmit={handleSubmit(submit)} noValidate>
      {generalError ? (
        <InlineAlert error={save.error} tone="danger" title={MODELS_COPY.routingSaveFailed}>
          {routingGeneralError(save.error) ?? errorMessage(save.error)}
        </InlineAlert>
      ) : null}
      {ROUTING_STEPS.map((step) => (
        <RoutingRow
          key={step}
          step={step}
          control={control}
          register={register}
          errors={errors}
          credentialOptions={credentialOptions}
          credentialOf={(id) => byId.get(id) ?? null}
          // LLM OCR reads page images: its model, or the default when OCR uses it.
          needsVision={step === 'ocr' || (step === 'default' && ocrUsesDefault)}
        />
      ))}
      <div className={styles.formActions}>
        {save.isSuccess && !isDirty ? (
          <span className={styles.saved} role="status">
            <CircleCheck aria-hidden="true" size={16} />
            {MODELS_COPY.saved}
          </span>
        ) : null}
        <Button type="submit" variant="primary" loading={save.isPending}>
          {MODELS_COPY.saveRouting}
        </Button>
      </div>
    </form>
  )
}

export default ModelRoutingForm
