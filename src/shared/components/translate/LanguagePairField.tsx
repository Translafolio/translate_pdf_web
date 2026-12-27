import { ArrowLeftRight } from 'lucide-react'
import { TRANSLATE_LABELS } from '../../constants/translateLabels'
import { useLanguages } from '../../hooks/useTranslateReferenceData'
import { errorMessage } from '../../utils/api/errorMessage'
import Button from '../ui/Button'
import IconButton from '../ui/IconButton'
import InlineAlert from '../ui/InlineAlert'
import Select from '../ui/Select'
import styles from './translate.module.css'

export type LanguagePairFieldProps = {
  source: string
  target: string
  onSourceChange: (code: string) => void
  onTargetChange: (code: string) => void
  sourceError?: string
  targetError?: string
}

/** `[From ▾] ⇄ [To ▾]`, from `GET /languages` (PLAN.md §5.2). */
const LanguagePairField = ({
  source,
  target,
  onSourceChange,
  onTargetChange,
  sourceError,
  targetError,
}: LanguagePairFieldProps) => {
  const languages = useLanguages()

  if (languages.isError) {
    return (
      <InlineAlert
        error={languages.error}
        tone="danger"
        title={TRANSLATE_LABELS.languagesFailed}
        action={
          <Button size="sm" onClick={() => languages.refetch()}>
            {TRANSLATE_LABELS.retry}
          </Button>
        }
      >
        {errorMessage(languages.error)}
      </InlineAlert>
    )
  }

  const options = (languages.data ?? []).map((language) => ({ value: language.code, label: language.name }))
  const placeholder = languages.isPending ? TRANSLATE_LABELS.languagesLoading : TRANSLATE_LABELS.languagePlaceholder
  // An unknown remembered code would show an empty select; treat it as unset.
  const known = (code: string) => options.some((option) => option.value === code)

  return (
    <fieldset className={styles.group}>
      <legend className="visually-hidden">{TRANSLATE_LABELS.languagePair}</legend>
      <div className={styles.pair}>
        <Select
          label={TRANSLATE_LABELS.source}
          options={options}
          value={known(source) ? source : undefined}
          onValueChange={onSourceChange}
          placeholder={placeholder}
          disabled={languages.isPending}
          error={sourceError}
        />
        <IconButton
          className={styles.swap}
          label={TRANSLATE_LABELS.swap}
          variant="ghost"
          icon={<ArrowLeftRight />}
          disabled={!source && !target}
          onClick={() => {
            onSourceChange(target)
            onTargetChange(source)
          }}
        />
        <Select
          label={TRANSLATE_LABELS.target}
          options={options}
          value={known(target) ? target : undefined}
          onValueChange={onTargetChange}
          placeholder={placeholder}
          disabled={languages.isPending}
          error={targetError}
        />
      </div>
    </fieldset>
  )
}

export default LanguagePairField
