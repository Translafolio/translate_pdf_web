import { ChevronRight } from 'lucide-react'
import { Controller, type Control, type FieldErrors, type UseFormRegister } from 'react-hook-form'
import { OCR_QUALITY_OPTIONS } from '../../constants/runLabels'
import { TRANSLATE_LABELS } from '../../constants/translateLabels'
import type { TranslateFormValues } from '../../models/translateForm'
import StepSlider from '../ui/StepSlider'
import Switch from '../ui/Switch'
import TextField from '../ui/TextField'
import RunModelFields from './RunModelFields'
import styles from './translate.module.css'

export type AdvancedOptionsProps = {
  control: Control<TranslateFormValues>
  register: UseFormRegister<TranslateFormValues>
  errors: FieldErrors<TranslateFormValues>
}

/** OCR quality, glossary series, the cache and a model for this run, folded away by default. */
const AdvancedOptions = ({ control, register, errors }: AdvancedOptionsProps) => (
  <details className={styles.advanced}>
    <summary className={styles.advancedSummary}>
      <ChevronRight aria-hidden="true" />
      {TRANSLATE_LABELS.advanced}
    </summary>
    <div className={styles.advancedBody}>
      <Controller
        control={control}
        name="ocrQuality"
        render={({ field }) => (
          <StepSlider
            label={TRANSLATE_LABELS.ocrQuality}
            hint={TRANSLATE_LABELS.ocrQualityHint}
            options={OCR_QUALITY_OPTIONS}
            value={field.value}
            onValueChange={field.onChange}
          />
        )}
      />
      <TextField
        label={TRANSLATE_LABELS.series}
        hint={TRANSLATE_LABELS.seriesHint}
        autoComplete="off"
        error={errors.series?.message}
        {...register('series')}
      />
      <Controller
        control={control}
        name="noCache"
        render={({ field }) => (
          <Switch
            label={TRANSLATE_LABELS.noCache}
            description={TRANSLATE_LABELS.noCacheHint}
            checked={field.value}
            onCheckedChange={field.onChange}
          />
        )}
      />
      <RunModelFields control={control} errors={errors} />
    </div>
  </details>
)

export default AdvancedOptions
