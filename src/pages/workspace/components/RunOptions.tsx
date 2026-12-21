import { DOCUMENT_TYPE_OPTIONS, OCR_ENGINE_OPTIONS, OCR_QUALITY_OPTIONS } from '../../../shared/constants/runLabels'
import type { Run } from '../../../shared/models/api'
import { languagePair } from '../../../shared/utils/runs/documentStatus'
import { formatPageList } from '../utils/formatPageList'
import { WORKSPACE_COPY } from '../constants/workspaceCopy'
import styles from '../WorkspacePage.module.css'

const labelOf = <T extends string>(options: { value: T; label: string }[], value: T | null | undefined) =>
  options.find((option) => option.value === value)?.label ?? value ?? '—'

/** What a run was asked to do. */
const RunOptions = ({ run }: { run: Run }) => (
  <dl className={styles.options} aria-label={WORKSPACE_COPY.options}>
    <dt>{WORKSPACE_COPY.languages}</dt>
    <dd>{languagePair(run)}</dd>
    <dt>{WORKSPACE_COPY.documentType}</dt>
    <dd>{labelOf(DOCUMENT_TYPE_OPTIONS, run.options.document_type)}</dd>
    <dt>{WORKSPACE_COPY.ocr}</dt>
    <dd>
      {labelOf(OCR_ENGINE_OPTIONS, run.options.ocr_engine)} · {labelOf(OCR_QUALITY_OPTIONS, run.options.ocr_quality)}
    </dd>
    <dt>{WORKSPACE_COPY.pagesOption}</dt>
    <dd>{run.options.pages?.length ? formatPageList(run.options.pages) : WORKSPACE_COPY.allPages}</dd>
    {run.cache_hit ? (
      <>
        <dt>{WORKSPACE_COPY.cache}</dt>
        <dd>{WORKSPACE_COPY.fromCache}</dd>
      </>
    ) : null}
  </dl>
)

export default RunOptions
