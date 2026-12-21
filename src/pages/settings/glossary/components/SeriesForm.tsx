import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, X } from 'lucide-react'
import { useState } from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import Button from '../../../../shared/components/ui/Button'
import IconButton from '../../../../shared/components/ui/IconButton'
import TextField from '../../../../shared/components/ui/TextField'
import { problemFieldErrors } from '../../../../shared/utils/api/problemFields'
import { GLOSSARY_COPY, MAX_ALIASES } from '../constants/glossaryCopy'
import { useSaveSeries } from '../hooks/useGlossaryMutations'
import { SERIES_FORM_DEFAULTS, SeriesFormSchema, toSeries, type SeriesFormValues } from '../models/seriesForm'
import styles from '../GlossarySettingsPage.module.css'
import SaveNotice from './SaveNotice'

/** Title and other titles of a series, posted to `POST /series` (PLAN.md §5.6). */
const SeriesForm = () => {
  const save = useSaveSeries()
  const [saved, setSaved] = useState<string | null>(null)
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<SeriesFormValues>({
    resolver: zodResolver(SeriesFormSchema),
    mode: 'onTouched',
    defaultValues: SERIES_FORM_DEFAULTS,
  })
  const aliases = useFieldArray({ control, name: 'aliases' })

  const submit = (values: SeriesFormValues) => {
    setSaved(null)
    save.mutate(toSeries(values), {
      onSuccess: () => {
        setSaved(GLOSSARY_COPY.seriesSaved(values.title))
        // Keep the inputs attached: the React Compiler keeps their ref callbacks.
        reset(SERIES_FORM_DEFAULTS, { keepFieldsRef: true })
      },
      onError: (error) => {
        problemFieldErrors(error, ['title'] as const).forEach(({ field, message }) => setError(field, { message }))
      },
    })
  }

  return (
    <section className={styles.card} aria-labelledby="series-form-title">
      <header>
        <h2 id="series-form-title">{GLOSSARY_COPY.seriesTitle}</h2>
        <p className={styles.muted}>{GLOSSARY_COPY.seriesText}</p>
      </header>
      <form className={styles.form} onSubmit={handleSubmit(submit)} noValidate>
        <TextField
          label={GLOSSARY_COPY.seriesName}
          hint={GLOSSARY_COPY.seriesNameHint}
          autoComplete="off"
          maxLength={255}
          error={errors.title?.message}
          {...register('title')}
        />
        <fieldset className={styles.group}>
          <legend className={styles.legend}>{GLOSSARY_COPY.aliases}</legend>
          <p className={styles.muted}>{GLOSSARY_COPY.aliasesHint}</p>
          {aliases.fields.map((field, index) => (
            <div key={field.id} className={styles.row}>
              <TextField
                className={styles.grow}
                label={GLOSSARY_COPY.alias(index + 1)}
                hideLabel
                autoComplete="off"
                maxLength={255}
                error={errors.aliases?.[index]?.value?.message}
                {...register(`aliases.${index}.value`)}
              />
              <IconButton
                variant="ghost"
                label={GLOSSARY_COPY.removeAlias(index + 1)}
                icon={<X />}
                onClick={() => aliases.remove(index)}
              />
            </div>
          ))}
          <Button
            className={styles.add}
            size="sm"
            variant="ghost"
            leadingIcon={<Plus />}
            disabled={aliases.fields.length >= MAX_ALIASES}
            onClick={() => aliases.append({ value: '' })}
          >
            {GLOSSARY_COPY.addAlias}
          </Button>
        </fieldset>
        <SaveNotice saved={saved} error={save.error} />
        <Button className={styles.submit} type="submit" variant="primary" loading={save.isPending}>
          {GLOSSARY_COPY.saveSeries}
        </Button>
      </form>
    </section>
  )
}

export default SeriesForm
