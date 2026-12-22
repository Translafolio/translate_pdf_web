import SegmentedControl from '../../../../shared/components/ui/SegmentedControl'
import StepSlider from '../../../../shared/components/ui/StepSlider'
import TextField from '../../../../shared/components/ui/TextField'
import { TRANSLATE_LABELS } from '../../../../shared/constants/translateLabels'
import {
  COMPRESSION_LEVELS,
  PDF_TOOLS_COPY,
  ROTATION_ANGLES,
  TURN_OPTIONS,
  type PdfToolDefinition,
} from '../constants/pdfToolsCopy'
import type { PageCount, PdfToolSettings } from '../models/pdfTool'
import styles from '../PdfToolsPage.module.css'

export type ToolOptionFieldProps = {
  tool: PdfToolDefinition
  settings: PdfToolSettings
  pageCount: PageCount
  error: string | null
  onChange: (settings: PdfToolSettings) => void
}

type PageTextFieldProps = Omit<ToolOptionFieldProps, 'tool'> & { label: string; hint: string }

const pageHint = (hint: string, pageCount: PageCount) => {
  if (pageCount === null) return hint
  const count = pageCount === 'counting' ? PDF_TOOLS_COPY.counting : TRANSLATE_LABELS.pageCountHint(pageCount)
  return `${hint} ${count}`
}

const PageTextField = ({ label, hint, settings, pageCount, error, onChange }: PageTextFieldProps) => (
  <TextField
    label={label}
    hint={pageHint(hint, pageCount)}
    autoComplete="off"
    spellCheck={false}
    error={error ?? undefined}
    value={settings.text}
    onChange={(event) => onChange({ ...settings, text: event.target.value })}
  />
)

/** The tool's own setting: page text, compression level or rotation angle. */
const ToolOptionField = ({ tool, ...field }: ToolOptionFieldProps) => {
  const { settings, onChange } = field
  if (tool.option === 'none') return null
  if (tool.option === 'level') {
    return (
      <StepSlider
        label={tool.optionLabel}
        hint={tool.optionHint}
        options={COMPRESSION_LEVELS}
        value={settings.level}
        onValueChange={(level) => onChange({ ...settings, level })}
      />
    )
  }
  if (tool.option !== 'angle') return <PageTextField {...field} label={tool.optionLabel} hint={tool.optionHint} />
  return (
    <>
      <div className={styles.field}>
        <span className={styles.fieldLabel}>{tool.optionLabel}</span>
        <SegmentedControl
          label={tool.optionLabel}
          options={ROTATION_ANGLES}
          value={settings.angle}
          onValueChange={(angle) => onChange({ ...settings, angle })}
          className={styles.segments}
        />
      </div>
      <div className={styles.field}>
        <span className={styles.fieldLabel}>{TRANSLATE_LABELS.pages}</span>
        <SegmentedControl
          label={TRANSLATE_LABELS.pages}
          options={TURN_OPTIONS}
          value={settings.turn}
          onValueChange={(turn) => onChange({ ...settings, turn })}
          className={styles.segments}
        />
      </div>
      {settings.turn === 'some' ? (
        <PageTextField {...field} label={TRANSLATE_LABELS.pageList} hint={tool.optionHint} />
      ) : null}
    </>
  )
}

export default ToolOptionField
