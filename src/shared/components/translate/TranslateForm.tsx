import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { DOCUMENT_TYPE_OPTIONS } from '../../constants/runLabels'
import { TRANSLATE_LABELS } from '../../constants/translateLabels'
import { useAllFiles } from '../../hooks/useFiles'
import { useJobActions } from '../../hooks/useJobActions'
import type { PdfFile } from '../../models/api'
import { translateFormSchema, type TranslateFormValues } from '../../models/translateForm'
import { translatePreferences } from '../../utils/storage/translatePreferences'
import { toRunOptions, translateFormDefaults } from '../../utils/translateOptions'
import fieldStyles from '../ui/Field.module.css'
import SegmentedControl from '../ui/SegmentedControl'
import AdvancedOptions from './AdvancedOptions'
import ExistingFileField from './ExistingFileField'
import FileField from './FileField'
import LanguagePairField from './LanguagePairField'
import OcrEngineField from './OcrEngineField'
import PagesField from './PagesField'
import styles from './translate.module.css'

export type TranslateFormProps = {
  id: string
  /** A document of the account to translate. It can't be changed in the form. */
  stored: PdfFile | null
  /** A new PDF to start with. */
  upload: File | null
  /** Called once the work is handed over, with the document's id when it has one. */
  onSubmitted: (fileId: string | null) => void
}

const SOURCE_OPTIONS = [
  { value: 'upload' as const, label: TRANSLATE_LABELS.sourceUpload },
  { value: 'existing' as const, label: TRANSLATE_LABELS.sourceExisting },
]

/** Chooses the file, languages and options, then hands the work to a toast (PLAN.md §5.2). */
const TranslateForm = ({ id, stored, upload: dropped, onSubmitted }: TranslateFormProps) => {
  const { start } = useJobActions()
  const [defaults] = useState(() => translateFormDefaults(translatePreferences.get(), dropped, stored))
  const {
    control,
    register,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<TranslateFormValues>({
    resolver: zodResolver(translateFormSchema),
    mode: 'onTouched',
    defaultValues: defaults,
  })
  const [source, upload, fileId, sourceLanguage, targetLanguage, pagesMode, pageCount] = useWatch({
    control,
    name: ['source', 'upload', 'fileId', 'sourceLanguage', 'targetLanguage', 'pagesMode', 'pageCount'],
  })
  const files = useAllFiles(!stored && source === 'existing')

  const chooseFile = (file: PdfFile) => {
    setValue('fileId', file.id, { shouldValidate: true })
    setValue('pageCount', file.page_count)
    if (getValues('pageTo') === '') setValue('pageTo', String(file.page_count))
  }

  const chooseSource = (next: TranslateFormValues['source']) => {
    setValue('source', next)
    const file = next === 'existing' ? files.data?.find((candidate) => candidate.id === getValues('fileId')) : undefined
    setValue('pageCount', file?.page_count ?? null)
  }

  const submit = (values: TranslateFormValues) => {
    translatePreferences.set({
      sourceLanguage: values.sourceLanguage,
      targetLanguage: values.targetLanguage,
      documentType: values.documentType,
    })
    const options = toRunOptions(values)
    if (values.source === 'upload') {
      // The schema asks for a PDF when the source is a new upload.
      start({ kind: 'upload', file: values.upload as File }, options)
    } else {
      const existing = stored ?? files.data?.find((file) => file.id === values.fileId)
      if (existing) start({ kind: 'stored', file: existing }, options)
    }
    onSubmitted(values.source === 'existing' ? values.fileId : null)
  }

  return (
    <form id={id} className={styles.form} noValidate onSubmit={handleSubmit(submit)}>
      {stored ? null : (
        <SegmentedControl
          label={TRANSLATE_LABELS.sourceKind}
          options={SOURCE_OPTIONS}
          value={source}
          onValueChange={chooseSource}
        />
      )}
      {source === 'existing' && !stored ? (
        <ExistingFileField files={files} fileId={fileId} onFileChange={chooseFile} error={errors.fileId?.message} />
      ) : (
        <FileField
          stored={stored}
          upload={upload}
          onUploadChange={(file) => setValue('upload', file, { shouldValidate: file !== null })}
          error={errors.upload?.message}
        />
      )}
      <LanguagePairField
        source={sourceLanguage}
        target={targetLanguage}
        onSourceChange={(code) => setValue('sourceLanguage', code, { shouldValidate: true })}
        onTargetChange={(code) => setValue('targetLanguage', code, { shouldValidate: true })}
        sourceError={errors.sourceLanguage?.message}
        targetError={errors.targetLanguage?.message}
      />
      <div className={styles.group}>
        <span className={styles.groupLabel}>{TRANSLATE_LABELS.documentType}</span>
        <Controller
          control={control}
          name="documentType"
          render={({ field }) => (
            <SegmentedControl
              label={TRANSLATE_LABELS.documentType}
              options={DOCUMENT_TYPE_OPTIONS}
              value={field.value}
              onValueChange={field.onChange}
            />
          )}
        />
        <p className={fieldStyles.hint}>{TRANSLATE_LABELS.documentTypeHint}</p>
      </div>
      <Controller
        control={control}
        name="ocrEngine"
        render={({ field }) => <OcrEngineField value={field.value} onValueChange={field.onChange} />}
      />
      <PagesField
        mode={pagesMode}
        onModeChange={(mode) => setValue('pagesMode', mode)}
        pageCount={pageCount}
        inputs={{ pageFrom: register('pageFrom'), pageTo: register('pageTo'), pageList: register('pageList') }}
        errors={errors}
      />
      <AdvancedOptions control={control} errors={errors} />
    </form>
  )
}

export default TranslateForm
