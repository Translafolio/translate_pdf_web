import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { DOCUMENT_TYPE_OPTIONS } from '../../constants/runLabels'
import { TRANSLATE_LABELS } from '../../constants/translateLabels'
import { useJobActions } from '../../hooks/useJobActions'
import type { PdfFile } from '../../models/api'
import { translateFormSchema, type TranslateFormValues } from '../../models/translateForm'
import { translatePreferences } from '../../utils/storage/translatePreferences'
import { toRunOptions, translateFormDefaults } from '../../utils/translateOptions'
import fieldStyles from '../ui/Field.styles'
import SegmentedControl from '../ui/SegmentedControl'
import AdvancedOptions from './AdvancedOptions'
import ExistingFileField from './ExistingFileField'
import FileField from './FileField'
import LanguagePairField from './LanguagePairField'
import OcrEngineField from './OcrEngineField'
import PagesField from './PagesField'
import TranslationQueue, { type QueueItem } from './TranslationQueue'
import styles from './translate.styles'

export type TranslateFormProps = {
  batch?: (File | PdfFile)[]
  onCount?: (count: number) => void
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
const makeItems = (batch: (File | PdfFile)[]) =>
  batch.map((file, key) => {
    const stored = file instanceof File ? null : file
    return {
      key,
      stored,
      values: translateFormDefaults(translatePreferences.get(), file instanceof File ? file : null, stored),
    }
  })

const TranslateForm = ({
  id,
  stored: fixed,
  upload: dropped,
  onSubmitted,
  batch = [],
  onCount,
}: TranslateFormProps) => {
  const { start, startBatch } = useJobActions()
  const [queue, setQueue] = useState(() => makeItems(batch))
  const [index, setIndex] = useState(0)
  const stored = queue[index]?.stored ?? fixed
  const [defaults] = useState(
    () => queue[0]?.values ?? translateFormDefaults(translatePreferences.get(), dropped, stored),
  )
  const {
    control,
    register,
    handleSubmit,
    setValue,
    getValues,
    reset,
    trigger,
    formState: { errors },
  } = useForm<TranslateFormValues>({
    resolver: zodResolver(translateFormSchema),
    mode: 'onTouched',
    defaultValues: defaults,
  })
  const [source, upload, sourceLanguage, targetLanguage, pageList, skipPages, pageCount] = useWatch({
    control,
    name: ['source', 'upload', 'sourceLanguage', 'targetLanguage', 'pageList', 'skipPages', 'pageCount'],
  })
  const [chosen, setChosen] = useState<PdfFile | null>(null)

  const chooseFile = (file: PdfFile) => {
    setChosen(file)
    setValue('fileId', file.id, { shouldValidate: true })
    setValue('pageCount', file.page_count)
  }

  const chooseSource = (next: TranslateFormValues['source']) => {
    setValue('source', next)
    const file = next === 'existing' ? chosen : null
    setValue('pageCount', file?.page_count ?? null)
  }

  const currentQueue = () => queue.map((item, i) => (i === index ? { ...item, values: getValues() } : item))
  const selectItem = (items: QueueItem[], next: number) => {
    setIndex(next)
    setQueue(items)
    onCount?.(items.length)
    reset(items[next].values)
  }
  const applyAll = () => {
    const {
      sourceLanguage,
      targetLanguage,
      documentType,
      ocrEngine,
      ocrQuality,
      noCache,
      customModel,
      credentialId,
      model,
    } = getValues()
    setQueue(
      currentQueue().map((item) => ({
        ...item,
        values: {
          ...item.values,
          sourceLanguage,
          targetLanguage,
          documentType,
          ocrEngine,
          ocrQuality,
          noCache,
          customModel,
          credentialId,
          model,
        },
      })),
    )
  }
  const submit = (values: TranslateFormValues) => {
    translatePreferences.set({
      sourceLanguage: values.sourceLanguage,
      targetLanguage: values.targetLanguage,
      documentType: values.documentType,
    })
    if (queue.length > 1) {
      const items = currentQueue()
      const invalid = items.findIndex((item) => !translateFormSchema.safeParse(item.values).success)
      if (invalid >= 0) {
        selectItem(items, invalid)
        void trigger()
        return
      }
      void startBatch(
        items.map((item) => ({
          source: item.stored ? { kind: 'stored', file: item.stored } : { kind: 'upload', file: item.values.upload! },
          options: toRunOptions(translateFormSchema.parse(item.values)),
        })),
      )
      onSubmitted(null)
      return
    }
    const options = toRunOptions(values)
    if (values.source === 'upload') {
      // The schema asks for a PDF when the source is a new upload.
      start({ kind: 'upload', file: values.upload as File }, options)
    } else {
      const existing = (stored ?? chosen) as PdfFile
      start({ kind: 'stored', file: existing }, options)
    }
    onSubmitted(values.source === 'existing' ? values.fileId : null)
  }

  return (
    <form id={id} className={styles.form} noValidate onSubmit={handleSubmit(submit)}>
      {queue.length > 1 ? (
        <TranslationQueue
          items={queue}
          index={index}
          onChange={(items, next) => {
            const snapshot = getValues()
            selectItem(
              items.map((item) => (item.key === queue[index].key ? { ...item, values: snapshot } : item)),
              next,
            )
          }}
          onApply={applyAll}
        />
      ) : stored ? null : (
        <SegmentedControl
          label={TRANSLATE_LABELS.sourceKind}
          options={SOURCE_OPTIONS}
          value={source}
          onValueChange={chooseSource}
        />
      )}
      {source === 'existing' && !stored ? (
        <ExistingFileField selected={chosen} onFileChange={chooseFile} error={errors.fileId?.message} />
      ) : (
        <FileField
          stored={stored}
          onBatch={(files) => selectItem(makeItems(files), 0)}
          locked={queue.length > 1}
          upload={upload}
          onPageCount={(count) => {
            setValue('pageCount', count)
          }}
          onUploadChange={(file) => {
            setValue('pageCount', null)
            setValue('upload', file, { shouldValidate: file !== null })
          }}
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
        pageCount={pageCount}
        pageList={pageList}
        skipPages={skipPages}
        inputs={{ pageList: register('pageList'), skipPages: register('skipPages') }}
        errors={errors}
      />
      <AdvancedOptions control={control} errors={errors} />
    </form>
  )
}

export default TranslateForm
