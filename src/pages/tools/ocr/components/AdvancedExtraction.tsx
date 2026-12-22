import { ChevronRight } from 'lucide-react'
import { Controller, type Control } from 'react-hook-form'
import translateStyles from '../../../../shared/components/translate/translate.module.css'
import Switch from '../../../../shared/components/ui/Switch'
import { TRANSLATE_LABELS } from '../../../../shared/constants/translateLabels'
import { OCR_COPY } from '../constants/ocrCopy'
import type { ExtractFormValues } from '../models/extractForm'

/** Reading again without the cache, folded away by default. */
const AdvancedExtraction = ({ control }: { control: Control<ExtractFormValues> }) => (
  <details className={translateStyles.advanced}>
    <summary className={translateStyles.advancedSummary}>
      <ChevronRight aria-hidden="true" />
      {TRANSLATE_LABELS.advanced}
    </summary>
    <div className={translateStyles.advancedBody}>
      <Controller
        control={control}
        name="noCache"
        render={({ field }) => (
          <Switch
            label={OCR_COPY.noCache}
            description={OCR_COPY.noCacheHint}
            checked={field.value}
            onCheckedChange={field.onChange}
          />
        )}
      />
    </div>
  </details>
)

export default AdvancedExtraction
