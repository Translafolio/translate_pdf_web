import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import Button from '../../../../shared/components/ui/Button'
import InlineAlert from '../../../../shared/components/ui/InlineAlert'
import Select from '../../../../shared/components/ui/Select'
import TextField from '../../../../shared/components/ui/TextField'
import { errorMessage } from '../../../../shared/utils/api/errorMessage'
import { problemFieldErrors } from '../../../../shared/utils/api/problemFields'
import { GLOSSARY_COPY, TERM_KINDS } from '../constants/glossaryCopy'
import { useSaveGlossaryTerm } from '../hooks/useGlossaryMutations'
import { useLanguageOptions } from '../hooks/useLanguageOptions'
import type { SavedSeries } from '../models/savedGlossary'
import { TERM_FORM_DEFAULTS, TermFormSchema, toGlossaryTerm, type TermFormValues } from '../models/termForm'
import styles from '../GlossarySettingsPage.module.css'
import SaveNotice from './SaveNotice'
import TranslationRows from './TranslationRows'

const KIND_OPTIONS = TERM_KINDS.map(({ value, label }) => ({ value, label }))
const FIELD_MAP = { series: 'series', source_language: 'sourceLanguage', source_term: 'sourceTerm' } as const

/** A term and its translations, posted to `POST /glossary-terms` (PLAN.md §5.6). */
const TermForm = ({ knownSeries }: { knownSeries: SavedSeries[] }) => {
  const save = useSaveGlossaryTerm()
  const languages = useLanguageOptions()
  const [saved, setSaved] = useState<string | null>(null)
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    getValues,
    formState: { errors },
  } = useForm<TermFormValues>({
    resolver: zodResolver(TermFormSchema),
    mode: 'onTouched',
    defaultValues: TERM_FORM_DEFAULTS,
  })

  const submit = (values: TermFormValues) => {
    setSaved(null)
    save.mutate(toGlossaryTerm(values), {
      onSuccess: () => {
        setSaved(GLOSSARY_COPY.termSaved(values.sourceTerm))
        // Keep the series and language: the next term is usually from the same book.
        reset(
          { ...TERM_FORM_DEFAULTS, series: getValues('series'), sourceLanguage: getValues('sourceLanguage') },
          // Keep the inputs attached: the React Compiler keeps their ref callbacks.
          { keepFieldsRef: true },
        )
      },
      onError: (error) => {
        problemFieldErrors(error, ['series', 'source_language', 'source_term'] as const).forEach(({ field, message }) =>
          setError(FIELD_MAP[field], { message }),
        )
      },
    })
  }

  return (
    <section className={styles.card} aria-labelledby="term-form-title">
      <header>
        <h2 id="term-form-title">{GLOSSARY_COPY.termTitle}</h2>
        <p className={styles.muted}>{GLOSSARY_COPY.termText}</p>
      </header>
      {languages.error ? (
        <InlineAlert
          tone="danger"
          title={GLOSSARY_COPY.languagesFailed}
          action={
            <Button size="sm" onClick={() => languages.retry()}>
              {GLOSSARY_COPY.retry}
            </Button>
          }
        >
          {errorMessage(languages.error)}
        </InlineAlert>
      ) : null}
      <form className={styles.form} onSubmit={handleSubmit(submit)} noValidate>
        <TextField
          label={GLOSSARY_COPY.termSeries}
          hint={GLOSSARY_COPY.termSeriesHint}
          autoComplete="off"
          maxLength={255}
          list="glossary-known-series"
          error={errors.series?.message}
          {...register('series')}
        />
        <datalist id="glossary-known-series">
          {knownSeries.map((entry) => (
            <option key={entry.title} value={entry.title} />
          ))}
        </datalist>
        <div className={styles.pair}>
          <Controller
            control={control}
            name="sourceLanguage"
            render={({ field }) => (
              <Select
                label={GLOSSARY_COPY.sourceLanguage}
                options={languages.options}
                value={field.value || undefined}
                onValueChange={field.onChange}
                placeholder={languages.placeholder}
                disabled={languages.pending}
                error={errors.sourceLanguage?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="kind"
            render={({ field }) => (
              <Select
                label={GLOSSARY_COPY.kind}
                options={KIND_OPTIONS}
                value={field.value}
                onValueChange={field.onChange}
                error={errors.kind?.message}
              />
            )}
          />
        </div>
        <TextField
          label={GLOSSARY_COPY.sourceTerm}
          hint={GLOSSARY_COPY.sourceTermHint}
          autoComplete="off"
          maxLength={255}
          error={errors.sourceTerm?.message}
          {...register('sourceTerm')}
        />
        <TranslationRows control={control} register={register} errors={errors} languages={languages} />
        <SaveNotice saved={saved} error={save.error} />
        <Button className={styles.submit} type="submit" variant="primary" loading={save.isPending}>
          {GLOSSARY_COPY.saveTerm}
        </Button>
      </form>
    </section>
  )
}

export default TermForm
