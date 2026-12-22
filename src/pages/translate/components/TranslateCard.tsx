import { Link, useCanGoBack, useNavigate, useRouter } from '@tanstack/react-router'
import { Sparkles } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import TranslateForm from '../../../shared/components/translate/TranslateForm'
import Button from '../../../shared/components/ui/Button'
import { buttonClasses } from '../../../shared/components/ui/buttonClasses'
import Card from '../../../shared/components/ui/Card'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import { TRANSLATE_LABELS } from '../../../shared/constants/translateLabels'
import { useLlmSettings } from '../../../shared/hooks/useTranslateReferenceData'
import type { PdfFile } from '../../../shared/models/api'
import { useDroppedPdf } from '../../../shared/stores/useDroppedPdf'
import styles from '../TranslatePage.module.css'

const SettingsNotice = ({ settings }: { settings: ReturnType<typeof useLlmSettings> }) => {
  if (settings.isError) return <InlineAlert tone="warning" title={TRANSLATE_LABELS.settingsFailed} />
  if (settings.data !== null) return null
  return (
    <InlineAlert
      tone="warning"
      title={TRANSLATE_LABELS.settingsTitle}
      action={
        <Link to="/models" className={buttonClasses({ size: 'sm' })}>
          {TRANSLATE_LABELS.settingsLink}
        </Link>
      }
    >
      {TRANSLATE_LABELS.settingsText}
    </InlineAlert>
  )
}

/** The form with its actions. Submitting leaves the page at once; a toast takes over. */
const TranslateCard = ({ stored }: { stored: PdfFile | null }) => {
  const formId = useId()
  const navigate = useNavigate()
  const router = useRouter()
  const canGoBack = useCanGoBack()
  const settings = useLlmSettings()
  const [upload] = useState(() => useDroppedPdf.getState().file)

  // The dropped PDF belongs to this visit only.
  useEffect(() => () => useDroppedPdf.getState().setFile(null), [])

  const leave = () => {
    if (canGoBack) router.history.back()
    else void navigate({ to: '/' })
  }

  const showProgress = (fileId: string | null) => {
    if (fileId) void navigate({ to: '/documents/$fileId', params: { fileId }, replace: true })
    else void navigate({ to: '/documents', replace: true })
  }

  return (
    <Card className={styles.card}>
      <SettingsNotice settings={settings} />
      <TranslateForm id={formId} stored={stored} upload={stored ? null : upload} onSubmitted={showProgress} />
      <footer className={styles.actions}>
        <Button
          type="submit"
          form={formId}
          variant="ai"
          leadingIcon={<Sparkles />}
          // Without saved models the run would be refused (`llm_settings_required`).
          disabled={settings.data === null}
        >
          {TRANSLATE_LABELS.submit}
        </Button>
        <Button onClick={leave}>{TRANSLATE_LABELS.cancel}</Button>
      </footer>
    </Card>
  )
}

export default TranslateCard
