import { Link } from '@tanstack/react-router'
import { Sparkles } from 'lucide-react'
import { useId } from 'react'
import { TRANSLATE_LABELS } from '../../constants/translateLabels'
import { useLlmSettings } from '../../hooks/useTranslateReferenceData'
import { useTranslateDialog } from '../../stores/useTranslateDialog'
import Button from '../ui/Button'
import { buttonClasses } from '../ui/buttonClasses'
import Dialog from '../ui/Dialog'
import InlineAlert from '../ui/InlineAlert'
import TranslateForm from './TranslateForm'
import styles from './translate.module.css'

const SettingsNotice = ({ onNavigate }: { onNavigate: () => void }) => {
  const settings = useLlmSettings()
  if (settings.isError) {
    return <InlineAlert className={styles.notice} tone="warning" title={TRANSLATE_LABELS.settingsFailed} />
  }
  if (settings.data !== null) return null
  return (
    <InlineAlert
      className={styles.notice}
      tone="warning"
      title={TRANSLATE_LABELS.settingsTitle}
      action={
        <Link to="/settings/models" className={buttonClasses({ size: 'sm' })} onClick={onNavigate}>
          {TRANSLATE_LABELS.settingsLink}
        </Link>
      }
    >
      {TRANSLATE_LABELS.settingsText}
    </InlineAlert>
  )
}

/**
 * The one translate dialog, opened from the rail, the dashboard, row menus
 * and file drops. Submitting closes it at once; a toast takes over (§5.2).
 */
const TranslateDialog = () => {
  const formId = useId()
  const open = useTranslateDialog((state) => state.open)
  const target = useTranslateDialog((state) => state.target)
  const session = useTranslateDialog((state) => state.session)
  const setOpen = useTranslateDialog((state) => state.setOpen)
  // Without saved models the run would be refused (`llm_settings_required`).
  const settings = useLlmSettings()
  const missingSettings = settings.data === null

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
      title={TRANSLATE_LABELS.title}
      description={TRANSLATE_LABELS.description}
      footer={
        <>
          <Button onClick={() => setOpen(false)}>{TRANSLATE_LABELS.cancel}</Button>
          <Button
            type="submit"
            form={formId}
            variant="ai"
            leadingIcon={<Sparkles />}
            disabled={missingSettings}
          >
            {TRANSLATE_LABELS.submit}
          </Button>
        </>
      }
    >
      <SettingsNotice onNavigate={() => setOpen(false)} />
      <TranslateForm key={session} id={formId} target={target} onSubmitted={() => setOpen(false)} />
    </Dialog>
  )
}

export default TranslateDialog
