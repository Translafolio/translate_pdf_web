import { Link } from '@tanstack/react-router'
import { Download, Eye, X } from 'lucide-react'
import DocumentStatusChip from '../../../shared/components/documents/DocumentStatusChip'
import Button from '../../../shared/components/ui/Button'
import { buttonClasses } from '../../../shared/components/ui/buttonClasses'
import { RUN_LABELS } from '../../../shared/constants/runLabels'
import type { PdfFile, Run } from '../../../shared/models/api'
import { hasResult } from '../../../shared/utils/runs/documentStatus'
import { isRunSettled } from '../../../shared/utils/runs/runEvents'
import { RUN_COPY } from '../constants/runCopy'
import styles from '../RunPage.module.css'

export type RunHeaderProps = {
  fileId: string
  file: PdfFile | null
  run: Run | null
  title: string
  onDownload: (file: PdfFile, run: Run) => void
  onCancel: (run: Run) => void
}

type RunActionsProps = Pick<RunHeaderProps, 'file' | 'onDownload' | 'onCancel'> & { run: Run }

const RunActions = ({ file, run, onDownload, onCancel }: RunActionsProps) => (
  <div className={styles.titleActions}>
    {!isRunSettled(run) && !run.rendering ? (
      <Button leadingIcon={<X />} onClick={() => onCancel(run)}>
        {RUN_LABELS.cancel}
      </Button>
    ) : null}
    {file && hasResult(run) ? (
      <>
        <Button leadingIcon={<Download />} onClick={() => onDownload(file, run)}>
          {RUN_COPY.download}
        </Button>
        <Link
          to="/documents/$fileId/view"
          params={{ fileId: file.id }}
          search={{ view: 'translated', run: run.id }}
          className={buttonClasses({ variant: 'primary' })}
        >
          <Eye aria-hidden="true" size={18} />
          {RUN_COPY.viewResult}
        </Link>
      </>
    ) : null}
  </div>
)

/** Documents / name / run, then the languages with the status and actions. */
const RunHeader = ({ fileId, file, run, title, onDownload, onCancel }: RunHeaderProps) => (
  <header>
    <nav className={styles.breadcrumb} aria-label={RUN_COPY.breadcrumb}>
      <ol>
        <li>
          <Link to="/documents">{RUN_COPY.documents}</Link>
        </li>
        <li>
          <Link to="/documents/$fileId" params={{ fileId }} className={styles.breadcrumbFile}>
            {file?.name ?? RUN_COPY.fallbackDocument}
          </Link>
        </li>
        <li>
          <span aria-current="page">{RUN_COPY.fallbackTitle}</span>
        </li>
      </ol>
    </nav>
    <div className={styles.titleRow}>
      <h1 className={styles.title}>{title}</h1>
      {run ? <DocumentStatusChip run={run} /> : null}
      {run ? <RunActions file={file} run={run} onDownload={onDownload} onCancel={onCancel} /> : null}
    </div>
  </header>
)

export default RunHeader
