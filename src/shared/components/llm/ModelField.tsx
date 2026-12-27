import { RefreshCw } from 'lucide-react'
import { credentialProvider, type ProviderChoice } from '../../constants/providers'
import { MODEL_LABELS } from '../../constants/modelLabels'
import { useKnownModels } from '../../hooks/useKnownModels'
import { useCredentialModels } from '../../hooks/useCredentialModels'
import type { KnownLlmModel, LlmCredential } from '../../models/api'
import { formatTokens } from '../../utils/format'
import Combobox from '../ui/Combobox'
import IconButton from '../ui/IconButton'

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

const hintFor = (provider: ProviderChoice | null, known: KnownLlmModel[], value: string, needsVision: boolean) => {
  if (!provider) return MODEL_LABELS.chooseCredential
  const name = value.trim()
  if (name === '' || known.length === 0) return undefined
  // A name saved with its provider prefix still means the same model.
  const model = known.find((candidate) => candidate.id === name || `${provider}/${candidate.id}` === name)
  if (!model) return MODEL_LABELS.unknown
  if (needsVision && !model.supports_vision) return MODEL_LABELS.needsVision
  return describe(model)
}

const discoveryHint = (query: ReturnType<typeof useCredentialModels>) => {
  if (query.isFetching) return MODEL_LABELS.modelsLoading
  if (query.isError || !query.data) return MODEL_LABELS.modelsFailed
  return query.data.length === 0 ? MODEL_LABELS.modelsEmpty : undefined
}

/** Custom and Ollama endpoints report IDs without the capability metadata of the static catalogue. */
const ModelField = ({ label, credential, value, onChange, onBlur, error, name, needsVision = false }: ModelFieldProps) => {
  const provider = credential ? credentialProvider(credential) : null
  const discover = provider === 'ollama' || provider === 'custom'
  const discovered = useCredentialModels(discover ? credential : null)
  const models = useKnownModels(discover ? null : provider)
  const known = models.data ?? []
  const suggestions = discover
    ? (discovered.data ?? []).map((id) => ({ value: id }))
    : known.map((model) => ({ value: model.id, hint: describe(model) }))

  return (
    <Combobox
      label={label}
      name={name}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      suggestions={suggestions}
      browseOnFocus={discover}
      trailing={discover && (
        <IconButton
          label={MODEL_LABELS.refreshModels}
          title={MODEL_LABELS.refreshModels}
          icon={<RefreshCw />}
          variant="ghost"
          size="sm"
          disabled={discovered.isFetching}
          aria-busy={discovered.isFetching}
          onClick={() => void discovered.refetch({ cancelRefetch: false })}
        />
      )}
      placeholder={MODEL_LABELS.placeholder}
      hint={discover ? discoveryHint(discovered) : hintFor(provider, known, value, needsVision)}
      error={error}
    />
  )
}

export default ModelField
