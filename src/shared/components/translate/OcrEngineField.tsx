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
    // The value is one of the engines the options list.
    hint={(OCR_ENGINE_OPTIONS.find((option) => option.value === value) as (typeof OCR_ENGINE_OPTIONS)[number]).description}
    options={OCR_ENGINE_OPTIONS}
    value={value}
    // The options are the engines, so the chosen value is one of them.
    onValueChange={(next) => onValueChange(next as OcrEngine)}
  />
)

export default OcrEngineField
