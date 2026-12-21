import { MODEL_LABELS } from '../../constants/modelLabels'
import { useKnownModels } from '../../hooks/useKnownModels'
import type { KnownLlmModel, LlmProvider } from '../../models/api'
import { formatTokens } from '../../utils/format'
import Combobox from '../ui/Combobox'

export type ModelFieldProps = {
  label: string
  /** The provider of the chosen credential; null before one is chosen. */
  provider: LlmProvider | null
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  error?: string
  name?: string
  /** The step reads page images (LLM OCR), so a text-only model won't do. */
  needsVision?: boolean
}

const describe = (model: KnownLlmModel) =>
  [
    model.supports_vision ? MODEL_LABELS.readsImages : MODEL_LABELS.textOnly,
    model.context_window_tokens ? MODEL_LABELS.context(formatTokens(model.context_window_tokens)) : null,
    model.max_output_tokens ? MODEL_LABELS.output(formatTokens(model.max_output_tokens)) : null,
  ]
    .filter(Boolean)
    .join(' · ')

const hintFor = (provider: LlmProvider | null, known: KnownLlmModel[], value: string, needsVision: boolean) => {
  if (!provider) return MODEL_LABELS.chooseCredential
  const name = value.trim()
  if (name === '' || known.length === 0) return undefined
  // A name saved with its provider prefix still means the same model.
  const model = known.find((candidate) => candidate.id === name || `${provider}/${candidate.id}` === name)
  if (!model) return MODEL_LABELS.unknown
  if (needsVision && !model.supports_vision) return MODEL_LABELS.needsVision
  return describe(model)
}

/** A model name, completed from the models LiteLLM knows for the credential's provider. */
const ModelField = ({ label, provider, value, onChange, onBlur, error, name, needsVision = false }: ModelFieldProps) => {
  const models = useKnownModels(provider)
  const known = models.data ?? []
  const suggestions = known.map((model) => ({ value: model.id, hint: describe(model) }))

  return (
    <Combobox
      label={label}
      name={name}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      suggestions={suggestions}
      placeholder={MODEL_LABELS.placeholder}
      hint={hintFor(provider, known, value, needsVision)}
      error={error}
    />
  )
}

export default ModelField
