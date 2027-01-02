import { Link, useNavigate } from '@tanstack/react-router'
import { CircleCheck, Download, FolderCheck, Languages } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import PdfSourcePreview from '../pdf/components/PdfSourcePreview'
import Button from '../../../shared/components/ui/Button'
import { buttonClasses } from '../../../shared/components/ui/buttonClasses'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import { useTranslatePdf } from '../../../shared/hooks/useTranslatePdf'
import { saveBlob } from '../../../shared/utils/api/downloadPdf'
import { errorMessage } from '../../../shared/utils/api/errorMessage'
import { formatBytes } from '../../../shared/utils/format'
import { isPdf } from '../../../shared/utils/pdf/isPdf'
import { TOOL_RUN_COPY } from '../constants/toolRunCopy'
import { useSaveDocument, type SaveState } from '../hooks/useSaveDocument'
import FileRow from './FileRow'
import styles from './ToolRun.styles'

const focusOnMount = (element: HTMLElement | null) => element?.focus()

const SaveNotice = ({ state }: { state: SaveState }) => {
  if (state.status === 'failed') {
    return (
      <InlineAlert error={state.error} tone="danger" title={TOOL_RUN_COPY.saveFailed}>
        {errorMessage(state.error)}
      </InlineAlert>
    )
  }
  if (state.status !== 'saved') return null
  const { file, isNew } = state.stored
  return (
    <InlineAlert
      tone={isNew ? 'success' : 'info'}
      title={isNew ? TOOL_RUN_COPY.saved : TOOL_RUN_COPY.alreadySaved}
      action={
        <Link to="/documents/$fileId" params={{ fileId: file.id }} className={buttonClasses({ size: 'sm' })}>
          {TOOL_RUN_COPY.open}
        </Link>
      }
    />
  )
}

export type ToolResultProps = {
  file: File
  /** What to know about the result, such as how much smaller it is. */
  note?: string
  /** Called once the file is downloaded, saved or sent to translate. */
  onUsed: () => void
  /** Where to go from here, such as starting again. */
  children: ReactNode
}

/** The new file and what to do with it. A ZIP can only be downloaded. */
const ToolResult = ({ file, note, onUsed, children }: ToolResultProps) => {
  const titleId = useId()
  const navigate = useNavigate()
  const translate = useTranslatePdf()
  const { state, save } = useSaveDocument()
  const canBeDocument = isPdf(file)

  const download = () => {
    saveBlob(file, file.name)
    onUsed()
  }

  const saveDocument = async () => {
    if (await save(file)) onUsed()
  }

  const sendToOcr = async () => {
    const open = (fileId: string) => {
      onUsed()
      void navigate({ to: '/tools/ocr', search: { file: fileId } })
    }
    if (state.status === 'saved') open(state.stored.file.id)
    else await save(file, (stored) => open(stored.file.id))
  }

  const sendToTranslate = () => {
    onUsed()
    translate(file)
  }

  return (
    <section ref={focusOnMount} tabIndex={-1} className={styles.result} aria-labelledby={titleId}>
      <div>
        <h2 id={titleId} className={styles.resultTitle}>
          <CircleCheck aria-hidden="true" />
          {canBeDocument ? TOOL_RUN_COPY.pdfReady : TOOL_RUN_COPY.zipReady}
        </h2>
        {note ? <p className={styles.note}>{note}</p> : null}
      </div>
      {canBeDocument ? (
        <PdfSourcePreview
          path={file}
          name={file.name}
          tool="merge"
          settings={{ text: '', level: 'medium', angle: '90', turn: 'all' }}
        />
      ) : null}
      <FileRow name={file.name} meta={formatBytes(file.size)} archive={!canBeDocument} />
      <div className={styles.actions}>
        <Button variant="primary" leadingIcon={<Download />} onClick={download}>
          {TOOL_RUN_COPY.download}
        </Button>
        {canBeDocument ? (
          <>
            <Button
              leadingIcon={<FolderCheck />}
              loading={state.status === 'saving'}
              disabled={state.status === 'saved'}
              onClick={() => void saveDocument()}
            >
              {TOOL_RUN_COPY.save}
            </Button>
            <Button loading={state.status === 'saving'} onClick={() => void sendToOcr()}>
              Continue to OCR
            </Button>
            <Button variant="ai" leadingIcon={<Languages />} onClick={sendToTranslate}>
              {TOOL_RUN_COPY.translate}
            </Button>
          </>
        ) : null}
      </div>
      <SaveNotice state={state} />
      <div className={styles.footer}>{children}</div>
    </section>
  )
}

export default ToolResult
