import SegmentedControl from '../../../../shared/components/ui/SegmentedControl'
import StepSlider from '../../../../shared/components/ui/StepSlider'
import TextField from '../../../../shared/components/ui/TextField'
import { COMPRESSION_LEVELS, ROTATION_ANGLES, type PdfToolDefinition } from '../constants/pdfToolsCopy'
import type { PdfToolSettings } from '../models/pdfTool'
import styles from '../PdfToolsPage.module.css'

export type ToolOptionFieldProps = {
  tool: PdfToolDefinition
  settings: PdfToolSettings
  error: string | null
  disabled: boolean
  onChange: (settings: PdfToolSettings) => void
}

/** The tool's own setting: page text, compression level or rotation angle. */
const ToolOptionField = ({ tool, settings, error, disabled, onChange }: ToolOptionFieldProps) => {
  if (tool.option === 'none') return null
  if (tool.option === 'level') {
    return (
      <StepSlider
        label={tool.optionLabel}
        hint={tool.optionHint}
        options={COMPRESSION_LEVELS}
        value={settings.level}
        disabled={disabled}
        onValueChange={(level) => onChange({ ...settings, level })}
      />
    )
  }
  if (tool.option === 'angle') {
    return (
      <div className={styles.field}>
        <span className={styles.fieldLabel}>{tool.optionLabel}</span>
        <SegmentedControl
          label={tool.optionLabel}
          options={ROTATION_ANGLES}
          value={settings.angle}
          onValueChange={(angle) => onChange({ ...settings, angle })}
        />
      </div>
    )
  }
  return (
    <TextField
      label={tool.optionLabel}
      hint={tool.optionHint}
      inputMode="numeric"
      autoComplete="off"
      maxLength={200}
      disabled={disabled}
      error={error ?? undefined}
      value={settings.text}
      onChange={(event) => onChange({ ...settings, text: event.target.value })}
    />
  )
}

export default ToolOptionField
