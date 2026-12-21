import { Controller, type Control } from 'react-hook-form'
import { OCR_ENGINE_OPTIONS } from '../../constants/runLabels'
import { TRANSLATE_LABELS } from '../../constants/translateLabels'
import type { TranslateFormValues } from '../../models/translateForm'
import Select from '../ui/Select'

export type OcrEngineFieldProps = {
  control: Control<TranslateFormValues>
}

const describe = (engine: string) =>
  OCR_ENGINE_OPTIONS.find((option) => option.value === engine)?.description ?? TRANSLATE_LABELS.ocrEngineHint

/** How the pages are read, with what the chosen engine is good at. */
const OcrEngineField = ({ control }: OcrEngineFieldProps) => (
  <Controller
    control={control}
    name="ocrEngine"
    render={({ field }) => (
      <Select
        label={TRANSLATE_LABELS.ocrEngine}
        hint={describe(field.value)}
        options={OCR_ENGINE_OPTIONS}
        value={field.value}
        onValueChange={field.onChange}
      />
    )}
  />
)

export default OcrEngineField
