import { FileText } from 'lucide-react'
import { useEffect } from 'react'
import EmptyState from '../../../shared/components/ui/EmptyState'
import type { PdfFile, Run } from '../../../shared/models/api'
import { resultPages } from '../../../shared/utils/runs/resultPages'
import { isRunSettled, renderingSucceeded } from '../../../shared/utils/runs/runEvents'
import { OVERVIEW_COPY } from '../constants/overviewCopy'
import { useTextEdits } from '../stores/useTextEdits'
import styles from '../DocumentOverviewPage.module.css'
import EditorPage from './EditorPage'
import SaveIndicator from './SaveIndicator'
import UpdatePdfBar from './UpdatePdfBar'

export type TextEditorProps = {
  file: PdfFile
  /** The newest run with a translated PDF, or null. */
  run: Run | null
  /** A translation is queued or running, so text may come soon. */
  waiting: boolean
}

/** The translated text, page by page, as a Notion-like editable document (PLAN.md §5.3). */
const TextEditor = ({ file, run, waiting }: TextEditorProps) => {
  const open = useTextEdits((state) => state.open)
  const settlePages = useTextEdits((state) => state.settlePages)
  const runId = run?.id ?? null

  useEffect(() => {
    if (runId) open(runId)
  }, [runId, open])

  // Pages stay edited until a PDF with them exists, also after a reload.
  useEffect(() => {
    if (run && isRunSettled(run)) settlePages(run.id, renderingSucceeded(run))
  }, [run, settlePages])

  return (
    <section className={styles.editor} aria-labelledby="translated-text">
      <header className={styles.sectionHeader}>
        <h2 id="translated-text">{OVERVIEW_COPY.text}</h2>
        {run ? <SaveIndicator /> : null}
      </header>
      {run ? (
        <>
          <p className={styles.muted}>{OVERVIEW_COPY.textIntro}</p>
          {resultPages(run, file.page_count).map((page) => (
            <EditorPage key={page} runId={run.id} page={page} />
          ))}
          <UpdatePdfBar file={file} run={run} />
        </>
      ) : (
        <EmptyState
          icon={<FileText />}
          title={OVERVIEW_COPY.textNone}
          description={waiting ? OVERVIEW_COPY.textWaiting : OVERVIEW_COPY.textNoneText}
        />
      )}
    </section>
  )
}

export default TextEditor
