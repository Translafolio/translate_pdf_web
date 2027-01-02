import PagedList from '../../../../shared/components/ui/PagedList'
import { useState, type SubmitEvent } from 'react'
import Button from '../../../../shared/components/ui/Button'
import InlineAlert from '../../../../shared/components/ui/InlineAlert'
import ToolProgress from '../../components/ToolProgress'
import ToolResult from '../../components/ToolResult'
import { TOOL_RUN_COPY } from '../../constants/toolRunCopy'
import type { DiscardGuard } from '../../hooks/useDiscardGuard'
import { useToolRun } from '../../hooks/useToolRun'
import { resultFileName } from '../../utils/resultFileName'
import { toolErrorMessage } from '../../utils/toolErrorMessage'
import { PDF_TOOLS_COPY, type PdfToolDefinition } from '../constants/pdfToolsCopy'
import { usePdfSources } from '../hooks/usePdfSources'
import type { PdfSource, PdfToolOption, PdfToolSettings } from '../models/pdfTool'
import styles from '../PdfToolsPage.styles'
import { compressionNote } from '../utils/compressionNote'
import { pdfToolRequest } from '../utils/pdfToolRequest'
import { originalPdfPath } from '../../../../shared/utils/runs/resultPages'
import PdfSourcePreview from './PdfSourcePreview'
import SourceField from './SourceField'
import ToolOptionField from './ToolOptionField'

const INITIAL_SETTINGS: PdfToolSettings = { text: '', level: 'medium', angle: '90', turn: 'all' }
const WITHOUT_PAGE_NUMBERS = new Set<PdfToolOption>(['none', 'level'])

const sizeOf = (source: PdfSource) => (source.kind === 'stored' ? source.file.size_bytes : source.file.size)

export type PdfToolFlowProps = {
  tool: PdfToolDefinition
  /** Asks before an unused result is lost. */
  guard: DiscardGuard
  onClose: () => void
}

/** Files, the tool's setting, the request, then its result. Mounted fresh for each tool. */
const PdfToolFlow = ({ tool, guard, onClose }: PdfToolFlowProps) => {
  const pdfs = usePdfSources({ multiple: tool.multiple, countPages: !WITHOUT_PAGE_NUMBERS.has(tool.option) })
  const [settings, setSettings] = useState(INITIAL_SETTINGS)
  const [showErrors, setShowErrors] = useState(false)
  const { state, run, reset } = useToolRun()

  const { sources } = pdfs
  const [first] = sources
  const isRunning = state.status === 'running'
  const isCounting = sources.some((source) => source.pageCount === 'counting')
  const hasSources = sources.length >= (tool.multiple ? 2 : 1)
  const request = pdfToolRequest(tool.id, sources, settings)
  const textError = 'error' in request ? request.error : null
  // Nothing typed can help when the pages can't be counted, so that shows at once.
  const isUncountable = tool.id === 'reorder' && first?.pageCount === null
  const showsTextError = !isCounting && (showErrors || isUncountable)

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    setShowErrors(true)
    if (!hasSources || !first || isCounting || isRunning || 'error' in request) return
    const file = await run(async (upload) => {
      const blob = await request.send(upload)
      return new File([blob], resultFileName(first.file.name, tool.resultEnding), { type: blob.type })
    })
    if (file) guard.markUnused()
  }

  if (state.status === 'done' && first) {
    const note = tool.id === 'compress' ? compressionNote(sizeOf(first), state.file.size) : undefined
    return (
      <ToolResult file={state.file} note={note} onUsed={guard.markUsed}>
        <Button variant="ghost" onClick={() => guard.leave(reset)}>
          {PDF_TOOLS_COPY.runAgain}
        </Button>
        <Button onClick={onClose}>{PDF_TOOLS_COPY.close}</Button>
      </ToolResult>
    )
  }

  return (
    <form className={styles.flow} noValidate onSubmit={(event) => void submit(event)}>
      <div className={styles.flow} inert={isRunning}>
        <SourceField pdfs={pdfs} multiple={tool.multiple} />
        <ToolOptionField
          tool={tool}
          settings={settings}
          pageCount={first?.pageCount ?? null}
          error={showsTextError ? textError : null}
          onChange={setSettings}
        />
        <PagedList items={sources} label="Preview files" size={3}>
          {(visible) =>
            visible.map((source) => (
              <PdfSourcePreview
                onChange={setSettings}
                key={source.id}
                path={source.kind === 'upload' ? source.file : originalPdfPath(source.file.id)}
                name={source.file.name}
                tool={tool.id}
                settings={settings}
              />
            ))
          }
        </PagedList>
      </div>
      {state.status === 'running' ? <ToolProgress upload={state.upload} /> : null}
      {state.status === 'failed' ? (
        <InlineAlert error={state.error} tone="danger" title={TOOL_RUN_COPY.failed} failedAction={tool.action}>
          {toolErrorMessage(state.error, sources.length)}
        </InlineAlert>
      ) : null}
      <p className={styles.muted}>{TOOL_RUN_COPY.privacy}</p>
      <div className={styles.flowActions}>
        <Button variant="ghost" onClick={isRunning ? reset : onClose}>
          {TOOL_RUN_COPY.cancel}
        </Button>
        <Button type="submit" variant="primary" disabled={!hasSources || isCounting} loading={isRunning}>
          {tool.action}
        </Button>
      </div>
    </form>
  )
}

export default PdfToolFlow
