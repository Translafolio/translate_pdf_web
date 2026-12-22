import { OCR_ENGINE_OPTIONS } from '../../constants/runLabels'
import { TRANSLATE_LABELS } from '../../constants/translateLabels'
import Select from '../ui/Select'

export type OcrEngine = (typeof OCR_ENGINE_OPTIONS)[number]['value']

export type OcrEngineFieldProps = {
  value: OcrEngine
  onValueChange: (engine: OcrEngine) => void
}

/** How the pages are read, with what the chosen engine is good at. */
const OcrEngineField = ({ value, onValueChange }: OcrEngineFieldProps) => (
  <Select
    label={TRANSLATE_LABELS.ocrEngine}
    hint={OCR_ENGINE_OPTIONS.find((option) => option.value === value)?.description ?? TRANSLATE_LABELS.ocrEngineHint}
    options={OCR_ENGINE_OPTIONS}
    value={value}
    onValueChange={(next) => {
      const engine = OCR_ENGINE_OPTIONS.find((option) => option.value === next)
      if (engine) onValueChange(engine.value)
    }}
  />
)

export default OcrEngineField
