import { zodResolver } from '@hookform/resolvers/zod'
import { ScanText, X } from 'lucide-react'
import { useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import ExistingFileField from '../../../../shared/components/translate/ExistingFileField'
import FileField from '../../../../shared/components/translate/FileField'
import ModelSettingsNotice from '../../../../shared/components/translate/ModelSettingsNotice'
import OcrEngineField from '../../../../shared/components/translate/OcrEngineField'
import PagesField from '../../../../shared/components/translate/PagesField'
import Button from '../../../../shared/components/ui/Button'
import fieldStyles from '../../../../shared/components/ui/Field.styles'
import SegmentedControl from '../../../../shared/components/ui/SegmentedControl'
import StepSlider from '../../../../shared/components/ui/StepSlider'
import { DOCUMENT_TYPE_OPTIONS, OCR_QUALITY_OPTIONS } from '../../../../shared/constants/runLabels'
import { TRANSLATE_LABELS } from '../../../../shared/constants/translateLabels'
import { useLlmSettings } from '../../../../shared/hooks/useTranslateReferenceData'
import type { PdfFile } from '../../../../shared/models/api'
import { OCR_COPY } from '../constants/ocrCopy'
import { useStartExtraction, type ExtractionSource } from '../hooks/useStartExtraction'
import { extractFormSchema, readsPicture, type ExtractFormValues } from '../models/extractForm'
import styles from '../OcrPage.styles'
import { extractFormDefaults, toExtractionOptions } from '../utils/extractOptions'
import { lastLanguage } from '../utils/lastLanguage'
import { READABLE_FILES } from '../utils/pictures'
import AdvancedExtraction from './AdvancedExtraction'
import LanguageField from './LanguageField'
import StartFailureAlert from './StartFailureAlert'
import StartProgress from './StartProgress'

const SOURCE_OPTIONS = [
  { value: 'upload' as const, label: OCR_COPY.newFile },
  { value: 'existing' as const, label: TRANSLATE_LABELS.sourceExisting },
]

const DROP = { title: OCR_COPY.dropTitle, hint: OCR_COPY.dropHint, accept: READABLE_FILES }

/** Chooses what to read and how, then opens the extraction (PLAN.md §5.7). */
const ExtractForm = ({ stored }: { stored: PdfFile | null }) => {
  const settings = useLlmSettings()
  const { start, cancel, stage, failure } = useStartExtraction()
  const [defaults] = useState(() => extractFormDefaults(lastLanguage.get(), stored))
  const {
    control,
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ExtractFormValues>({
    resolver: zodResolver(extractFormSchema),
    mode: 'onTouched',
    defaultValues: defaults,
  })
  const [source, upload, pageList, skipPages, pageCount, ocrEngine] = useWatch({
    control,
    name: ['source', 'upload', 'pageList', 'skipPages', 'pageCount', 'ocrEngine'],
  })
  const [chosen, setChosen] = useState<PdfFile | null>(null)
  const selected = chosen ?? stored
  const picture = readsPicture({ source, upload })
  const usesModel = ocrEngine === 'llm_ocr'

  const chooseFile = (file: PdfFile) => {
    setChosen(file)
    setValue('fileId', file.id, { shouldValidate: true })
    setValue('pageCount', file.page_count)
  }

  const chooseSource = (next: ExtractFormValues['source']) => {
    setValue('source', next)
    const file = next === 'existing' ? selected : null
    setValue('pageCount', file?.page_count ?? null)
  }

  const submit = async (values: ExtractFormValues) => {
    // The schema refuses a form without a document or a file.
    const chosen = (values.source === 'existing' ? values.fileId : values.upload) as ExtractionSource
    lastLanguage.set(values.language)
    const failed = await start(chosen, toExtractionOptions(values))
    if (!failed?.stored) return
    // The file is stored by now: trying again must not send it again.
    setValue('source', 'existing')
    setValue('upload', null)
    chooseFile(failed.stored)
  }

  return (
    <form className={styles.form} aria-label={OCR_COPY.form} noValidate onSubmit={handleSubmit(submit)}>
      <div className={styles.fields} inert={stage !== null}>
        <SegmentedControl
          label={TRANSLATE_LABELS.sourceKind}
          options={SOURCE_OPTIONS}
          value={source}
          onValueChange={chooseSource}
        />
        {source === 'existing' ? (
          <ExistingFileField selected={selected} onFileChange={chooseFile} error={errors.fileId?.message} />
        ) : (
          <div className={styles.group}>
            <FileField
              stored={null}
              upload={upload}
              onPageCount={(count) => {
                setValue('pageCount', count)
              }}
              onUploadChange={(file) => {
                setValue('pageCount', null)
                setValue('upload', file, { shouldValidate: file !== null })
              }}
              error={errors.upload?.message}
              drop={DROP}
            />
            <p className={fieldStyles.hint}>{picture ? OCR_COPY.savedPicture : OCR_COPY.savedPdf}</p>
          </div>
        )}
        <Controller
          control={control}
          name="language"
          render={({ field }) => (
            <LanguageField value={field.value} onValueChange={field.onChange} error={errors.language?.message} />
          )}
        />
        <div className={styles.group}>
          <span className={fieldStyles.label}>{TRANSLATE_LABELS.documentType}</span>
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
          <p className={fieldStyles.hint}>{OCR_COPY.documentTypeHint}</p>
        </div>
        <Controller
          control={control}
          name="ocrEngine"
          render={({ field }) => <OcrEngineField value={field.value} onValueChange={field.onChange} />}
        />
        {usesModel ? <ModelSettingsNotice settings={settings}>{OCR_COPY.settingsText}</ModelSettingsNotice> : null}
        <Controller
          control={control}
          name="ocrQuality"
          render={({ field }) => (
            <StepSlider
              label={OCR_COPY.quality}
              hint={TRANSLATE_LABELS.ocrQualityHint}
              options={OCR_QUALITY_OPTIONS}
              value={field.value}
              onValueChange={field.onChange}
            />
          )}
        />
        {picture ? null : (
          <PagesField
            pageCount={pageCount}
            pageList={pageList}
            skipPages={skipPages}
            inputs={{ pageList: register('pageList'), skipPages: register('skipPages') }}
            errors={errors}
          />
        )}
        <AdvancedExtraction control={control} />
      </div>
      {failure && !stage ? <StartFailureAlert failure={failure} /> : null}
      {stage ? <StartProgress stage={stage} /> : null}
      <footer className={styles.actions}>
        <Button
          type="submit"
          variant="primary"
          leadingIcon={<ScanText />}
          loading={stage !== null}
          // Without saved models the extraction would be refused (`llm_settings_required`).
          disabled={usesModel && settings.data === null}
        >
          {OCR_COPY.submit}
        </Button>
        {stage && stage.name !== 'starting' ? (
          <Button leadingIcon={<X />} onClick={cancel}>
            {OCR_COPY.cancel}
          </Button>
        ) : null}
      </footer>
    </form>
  )
}

export default ExtractForm
