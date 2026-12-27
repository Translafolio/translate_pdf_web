import Button from '../../../../shared/components/ui/Button'
import InlineAlert from '../../../../shared/components/ui/InlineAlert'
import Select from '../../../../shared/components/ui/Select'
import { TRANSLATE_LABELS } from '../../../../shared/constants/translateLabels'
import { useLanguages } from '../../../../shared/hooks/useTranslateReferenceData'
import { errorMessage } from '../../../../shared/utils/api/errorMessage'
import { OCR_COPY } from '../constants/ocrCopy'

export type LanguageFieldProps = {
  value: string
  onValueChange: (code: string) => void
  error?: string
}

/** The language of the text, from `GET /languages`. */
const LanguageField = ({ value, onValueChange, error }: LanguageFieldProps) => {
  const languages = useLanguages()
  if (languages.isError) {
    return (
      <InlineAlert
        error={languages.error}
        tone="danger"
        title={TRANSLATE_LABELS.languagesFailed}
        action={
          <Button size="sm" onClick={() => void languages.refetch()}>
            {OCR_COPY.retry}
          </Button>
        }
      >
        {errorMessage(languages.error)}
      </InlineAlert>
    )
  }
  const options = (languages.data ?? []).map((language) => ({ value: language.code, label: language.name }))
  return (
    <Select
      searchable
      label={OCR_COPY.language}
      options={options}
      // An unknown remembered code would show an empty select; treat it as unset.
      value={options.some((option) => option.value === value) ? value : undefined}
      onValueChange={onValueChange}
      placeholder={languages.isPending ? OCR_COPY.languagesLoading : OCR_COPY.languagePlaceholder}
      disabled={languages.isPending}
      error={error}
    />
  )
}

export default LanguageField
