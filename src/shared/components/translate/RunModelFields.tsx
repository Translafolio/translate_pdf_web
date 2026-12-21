import { Controller, useWatch, type Control, type FieldErrors } from 'react-hook-form'
import { TRANSLATE_LABELS } from '../../constants/translateLabels'
import { useLlmCredentials } from '../../hooks/useLlmCredentials'
import type { TranslateFormValues } from '../../models/translateForm'
import InlineAlert from '../ui/InlineAlert'
import ModelField from '../llm/ModelField'
import Select from '../ui/Select'
import Switch from '../ui/Switch'
import styles from './translate.module.css'

export type RunModelFieldsProps = {
  control: Control<TranslateFormValues>
  errors: FieldErrors<TranslateFormValues>
}

/** A model for this run only, in place of the saved settings (`RunOptions.llm`). */
const RunModelFields = ({ control, errors }: RunModelFieldsProps) => {
  const [customModel, credentialId, ocrEngine] = useWatch({ control, name: ['customModel', 'credentialId', 'ocrEngine'] })
  const credentials = useLlmCredentials()
  const provider = credentials.data?.find((credential) => credential.id === credentialId)?.provider ?? null
  const options = (credentials.data ?? []).map((credential) => ({ value: credential.id, label: credential.name }))

  return (
    <>
      <Controller
        control={control}
        name="customModel"
        render={({ field }) => (
          <Switch
            label={TRANSLATE_LABELS.customModel}
            description={TRANSLATE_LABELS.customModelHint}
            checked={field.value}
            onCheckedChange={field.onChange}
          />
        )}
      />
      {customModel && credentials.isError ? (
        <InlineAlert tone="danger" title={TRANSLATE_LABELS.credentialsFailed} />
      ) : null}
      {customModel ? (
        <div className={styles.modelFields}>
          <Controller
            control={control}
            name="credentialId"
            render={({ field }) => (
              <Select
                label={TRANSLATE_LABELS.credential}
                placeholder={TRANSLATE_LABELS.credentialPlaceholder}
                options={options}
                value={field.value === '' ? undefined : field.value}
                onValueChange={(value) => field.onChange(value)}
                error={errors.credentialId?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="model"
            render={({ field }) => (
              <ModelField
                label={TRANSLATE_LABELS.model}
                name={field.name}
                provider={provider}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                error={errors.model?.message}
                needsVision={ocrEngine === 'llm_ocr'}
              />
            )}
          />
        </div>
      ) : null}
    </>
  )
}

export default RunModelFields
