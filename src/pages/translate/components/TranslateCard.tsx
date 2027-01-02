import { useCanGoBack, useNavigate, useRouter } from '@tanstack/react-router'
import { Languages } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import ModelSettingsNotice from '../../../shared/components/translate/ModelSettingsNotice'
import TranslateForm from '../../../shared/components/translate/TranslateForm'
import Button from '../../../shared/components/ui/Button'
import Card from '../../../shared/components/ui/Card'
import { TRANSLATE_LABELS } from '../../../shared/constants/translateLabels'
import { useLlmSettings } from '../../../shared/hooks/useTranslateReferenceData'
import type { PdfFile } from '../../../shared/models/api'
import { useDroppedPdf } from '../../../shared/stores/useDroppedPdf'
import styles from '../TranslatePage.styles'

/** The form with its actions. Submitting leaves the page at once; a toast takes over. */
const TranslateCard = ({ stored }: { stored: PdfFile | null }) => {
  const formId = useId()
  const navigate = useNavigate()
  const router = useRouter()
  const canGoBack = useCanGoBack()
  const settings = useLlmSettings()
  const [drop] = useState(() => useDroppedPdf.getState())
  const [count, setCount] = useState(stored ? 0 : drop.stored.length || drop.files.length)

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
      <ModelSettingsNotice settings={settings}>{TRANSLATE_LABELS.settingsText}</ModelSettingsNotice>
      <TranslateForm
        id={formId}
        stored={stored}
        upload={stored ? null : drop.file}
        batch={stored ? [] : drop.stored.length ? drop.stored : drop.files}
        onCount={setCount}
        onSubmitted={showProgress}
      />
      <footer className={styles.actions}>
        <Button
          type="submit"
          form={formId}
          variant="ai"
          leadingIcon={<Languages />}
          // Without saved models the run would be refused (`llm_settings_required`).
          disabled={settings.data === null}
        >
          {count > 1 ? `Translate ${count} files` : TRANSLATE_LABELS.submit}
        </Button>
        <Button onClick={leave}>{TRANSLATE_LABELS.cancel}</Button>
      </footer>
    </Card>
  )
}

export default TranslateCard
