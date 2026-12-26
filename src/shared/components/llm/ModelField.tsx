import { MODEL_LABELS } from '../../constants/modelLabels'
import { useKnownModels } from '../../hooks/useKnownModels'
import { useOllamaModels } from '../../hooks/useOllamaModels'
import type { KnownLlmModel, LlmCredential, LlmProvider } from '../../models/api'
import { formatTokens } from '../../utils/format'
import Combobox from '../ui/Combobox'

export type ModelFieldProps = {
  label: string
  credential: LlmCredential | null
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

const ollamaHint = (query: ReturnType<typeof useOllamaModels>) => {
  if (query.isPending) return MODEL_LABELS.ollamaLoading
  if (!query.data) return MODEL_LABELS.ollamaFailed
  return query.data.length === 0 ? MODEL_LABELS.ollamaEmpty : undefined
}

/** Ollama reports installed tags without the capability metadata of the static catalogue. */
const ModelField = ({ label, credential, value, onChange, onBlur, error, name, needsVision = false }: ModelFieldProps) => {
  const provider = credential?.provider ?? null
  const ollama = provider === 'ollama'
  const installed = useOllamaModels(ollama ? credential : null)
  const models = useKnownModels(ollama ? null : provider)
  const known = models.data ?? []
  const suggestions = ollama
    ? (installed.data ?? []).map((id) => ({ value: id }))
    : known.map((model) => ({ value: model.id, hint: describe(model) }))

  return (
    <Combobox
      label={label}
      name={name}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      suggestions={suggestions}
      browseOnFocus={ollama}
      placeholder={MODEL_LABELS.placeholder}
      hint={ollama ? ollamaHint(installed) : hintFor(provider, known, value, needsVision)}
      error={error}
    />
  )
}

export default ModelField
