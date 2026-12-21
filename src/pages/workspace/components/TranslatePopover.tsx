import { ChevronDown, FileStack, FileText, Sparkles } from 'lucide-react'
import { useState } from 'react'
import LanguagePairField from '../../../shared/components/translate/LanguagePairField'
import Button from '../../../shared/components/ui/Button'
import Popover from '../../../shared/components/ui/Popover'
import { useJobActions } from '../../../shared/hooks/useJobActions'
import type { PdfFile } from '../../../shared/models/api'
import { useTranslateDialog } from '../../../shared/stores/useTranslateDialog'
import { translatePreferences } from '../../../shared/utils/storage/translatePreferences'
import { toRunOptions, translateFormDefaults } from '../../../shared/utils/translateOptions'
import { WORKSPACE_COPY } from '../constants/workspaceCopy'
import styles from '../WorkspacePage.module.css'

export type TranslatePopoverProps = { file: PdfFile; page: number }

/** `[English ▾] → [Korean ▾]`, then the whole document or the current page (image 8). */
const TranslatePopover = ({ file, page }: TranslatePopoverProps) => {
  const [open, setOpen] = useState(false)
  const [pair, setPair] = useState(() => translatePreferences.get())
  const [missing, setMissing] = useState(false)
  const { start } = useJobActions()
  const showDialog = useTranslateDialog((state) => state.show)

  const translate = (pages: number[] | null) => {
    if (!pair.sourceLanguage || !pair.targetLanguage) {
      setMissing(true)
      return
    }
    translatePreferences.set(pair)
    const options = toRunOptions(translateFormDefaults(pair, null))
    start({ kind: 'stored', file }, { ...options, pages })
    setOpen(false)
  }

  const moreOptions = () => {
    setOpen(false)
    showDialog({ kind: 'stored', file })
  }

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      label={WORKSPACE_COPY.translatePopover}
      align="end"
      trigger={
        <Button variant="primary" size="sm" leadingIcon={<Sparkles />}>
          {WORKSPACE_COPY.translate}
          <ChevronDown aria-hidden="true" size={16} />
        </Button>
      }
    >
      <div className={styles.translatePopover}>
        <LanguagePairField
          source={pair.sourceLanguage ?? ''}
          target={pair.targetLanguage ?? ''}
          onSourceChange={(code) => setPair((current) => ({ ...current, sourceLanguage: code }))}
          onTargetChange={(code) => setPair((current) => ({ ...current, targetLanguage: code }))}
          sourceError={missing && !pair.sourceLanguage ? WORKSPACE_COPY.chooseLanguages : undefined}
          targetError={missing && !pair.targetLanguage ? WORKSPACE_COPY.chooseLanguages : undefined}
        />
        <button type="button" className={styles.bigOption} onClick={() => translate(null)}>
          <FileStack aria-hidden="true" />
          <span>
            <strong>{WORKSPACE_COPY.translateEntire}</strong>
            <span>{WORKSPACE_COPY.translateEntireText(file.page_count)}</span>
          </span>
        </button>
        <button type="button" className={styles.bigOption} onClick={() => translate([page])}>
          <FileText aria-hidden="true" />
          <span>
            <strong>{WORKSPACE_COPY.translateCurrent}</strong>
            <span>{WORKSPACE_COPY.translateCurrentText(page)}</span>
          </span>
        </button>
        <button type="button" className={styles.moreOptions} onClick={moreOptions}>
          {WORKSPACE_COPY.moreOptions}
        </button>
      </div>
    </Popover>
  )
}

export default TranslatePopover
