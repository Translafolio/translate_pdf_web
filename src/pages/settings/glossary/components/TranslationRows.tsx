import { Plus, X } from 'lucide-react'
import { Controller, useFieldArray, type Control, type FieldErrors, type UseFormRegister } from 'react-hook-form'
import Button from '../../../../shared/components/ui/Button'
import IconButton from '../../../../shared/components/ui/IconButton'
import Select from '../../../../shared/components/ui/Select'
import TextField from '../../../../shared/components/ui/TextField'
import { GLOSSARY_COPY, MAX_TRANSLATIONS } from '../constants/glossaryCopy'
import type { useLanguageOptions } from '../hooks/useLanguageOptions'
import { EMPTY_TRANSLATION, type TermFormValues } from '../models/termForm'
import styles from '../GlossarySettingsPage.module.css'

export type TranslationRowsProps = {
  control: Control<TermFormValues>
  register: UseFormRegister<TermFormValues>
  errors: FieldErrors<TermFormValues>
  languages: ReturnType<typeof useLanguageOptions>
}

/** Target language and text, one row per language. */
const TranslationRows = ({ control, register, errors, languages }: TranslationRowsProps) => {
  const rows = useFieldArray({ control, name: 'translations' })
  const listError = errors.translations?.root?.message ?? errors.translations?.message

  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>{GLOSSARY_COPY.translations}</legend>
      <p className={styles.muted}>{GLOSSARY_COPY.translationsHint}</p>
      {rows.fields.map((field, index) => (
        <div key={field.id} className={styles.translationRow}>
          <Controller
            control={control}
            name={`translations.${index}.language`}
            render={({ field: language }) => (
              <Select
                label={GLOSSARY_COPY.targetLanguage(index + 1)}
                hideLabel
                options={languages.options}
                value={language.value || undefined}
                onValueChange={language.onChange}
                placeholder={languages.placeholder}
                disabled={languages.pending}
                error={errors.translations?.[index]?.language?.message}
              />
            )}
          />
          <TextField
            label={GLOSSARY_COPY.translation(index + 1)}
            hideLabel
            autoComplete="off"
            maxLength={255}
            error={errors.translations?.[index]?.text?.message}
            {...register(`translations.${index}.text`)}
          />
          <IconButton
            variant="ghost"
            label={GLOSSARY_COPY.removeTranslation(index + 1)}
            icon={<X />}
            disabled={rows.fields.length === 1}
            onClick={() => rows.remove(index)}
          />
        </div>
      ))}
      {listError ? <p className={styles.error}>{listError}</p> : null}
      <Button
        className={styles.add}
        size="sm"
        variant="ghost"
        leadingIcon={<Plus />}
        disabled={rows.fields.length >= MAX_TRANSLATIONS}
        onClick={() => rows.append(EMPTY_TRANSLATION)}
      >
        {GLOSSARY_COPY.addTranslation}
      </Button>
    </fieldset>
  )
}

export default TranslationRows
