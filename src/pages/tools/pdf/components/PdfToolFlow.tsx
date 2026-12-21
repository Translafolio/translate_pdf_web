import { FileText, X } from 'lucide-react'
import { useState } from 'react'
import { runPdfToolMock } from '../../../../mocks/toolsMock'
import Button from '../../../../shared/components/ui/Button'
import Dropzone from '../../../../shared/components/ui/Dropzone'
import IconButton from '../../../../shared/components/ui/IconButton'
import InlineAlert from '../../../../shared/components/ui/InlineAlert'
import { formatBytes } from '../../../../shared/utils/format'
import { PDF_TOOLS_COPY, type PdfToolDefinition } from '../constants/pdfToolsCopy'
import type { PdfToolSettings } from '../models/pdfTool'
import { validateToolText } from '../utils/validateToolText'
import styles from '../PdfToolsPage.module.css'
import ToolOptionField from './ToolOptionField'

const ACCEPT = 'application/pdf,.pdf'
type ChosenFile = { id: string; file: File }

const INITIAL_SETTINGS: PdfToolSettings = { text: '', level: 'medium', angle: '90' }

export type PdfToolFlowProps = {
  tool: PdfToolDefinition
  onClose: () => void
}

/** Files, the tool's setting, run, then the preview result. Mounted fresh for each tool. */
const PdfToolFlow = ({ tool, onClose }: PdfToolFlowProps) => {
  const [files, setFiles] = useState<ChosenFile[]>([])
  const [settings, setSettings] = useState(INITIAL_SETTINGS)
  const [touched, setTouched] = useState(false)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)

  const textError = validateToolText(tool.option, settings.text)
  const minimumFiles = tool.multiple ? 2 : 1
  const ready = files.length >= minimumFiles && textError === null

  const addFiles = (chosen: File[]) => {
    const added = chosen.map((file) => ({ id: crypto.randomUUID(), file }))
    setFiles((current) => (tool.multiple ? [...current, ...added] : added.slice(0, 1)))
  }

  const run = () => {
    setTouched(true)
    if (!ready) return
    setBusy(true)
    runPdfToolMock()
      .then(() => setDone(true))
      .finally(() => setBusy(false))
  }

  const restart = () => {
    setFiles([])
    setSettings(INITIAL_SETTINGS)
    setTouched(false)
    setDone(false)
  }

  if (done) {
    return (
      <div className={styles.flow}>
        <InlineAlert tone="success" title={PDF_TOOLS_COPY.done(tool.title)} />
        <div className={styles.flowActions}>
          <Button variant="ghost" onClick={restart}>
            {PDF_TOOLS_COPY.runAgain}
          </Button>
          <Button variant="primary" onClick={onClose}>
            {PDF_TOOLS_COPY.close}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.flow}>
      {tool.multiple || files.length === 0 ? (
        <Dropzone
          title={tool.multiple ? PDF_TOOLS_COPY.dropTitleMany : PDF_TOOLS_COPY.dropTitle}
          description={PDF_TOOLS_COPY.dropText}
          accept={ACCEPT}
          multiple={tool.multiple}
          disabled={busy}
          onFiles={addFiles}
        />
      ) : null}
      {files.length > 0 ? (
        <ol className={styles.files} aria-label={PDF_TOOLS_COPY.files}>
          {files.map(({ id, file }) => (
            <li key={id} className={styles.file}>
              <FileText aria-hidden="true" />
              <span className={styles.fileName}>{file.name}</span>
              <span className={styles.muted}>{formatBytes(file.size)}</span>
              <IconButton
                size="sm"
                variant="ghost"
                label={PDF_TOOLS_COPY.removeFile(file.name)}
                icon={<X />}
                disabled={busy}
                onClick={() => setFiles((current) => current.filter((entry) => entry.id !== id))}
              />
            </li>
          ))}
        </ol>
      ) : null}
      <ToolOptionField
        tool={tool}
        settings={settings}
        error={touched ? textError : null}
        disabled={busy}
        onChange={setSettings}
      />
      <div className={styles.flowActions}>
        <Button variant="ghost" onClick={onClose}>
          {PDF_TOOLS_COPY.cancel}
        </Button>
        <Button variant="primary" disabled={files.length < minimumFiles} loading={busy} onClick={run}>
          {busy ? PDF_TOOLS_COPY.running : tool.action}
        </Button>
      </div>
    </div>
  )
}

export default PdfToolFlow
