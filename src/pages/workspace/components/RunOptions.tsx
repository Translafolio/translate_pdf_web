import type { Run } from '../../../shared/models/api'
import { formatPageList } from '../../../shared/utils/formatPageList'
import { languagePair } from '../../../shared/utils/runs/documentStatus'
import { optionLabels } from '../../../shared/utils/runs/optionLabels'
import { WORKSPACE_COPY } from '../constants/workspaceCopy'
import styles from '../WorkspacePage.module.css'

/** What a run was asked to do. */
const RunOptions = ({ run }: { run: Run }) => {
  const labels = optionLabels(run.options)
  return (
    <dl className={styles.options} aria-label={WORKSPACE_COPY.options}>
      <dt>{WORKSPACE_COPY.languages}</dt>
      <dd>{languagePair(run)}</dd>
      <dt>{WORKSPACE_COPY.documentType}</dt>
      <dd>{labels.documentType}</dd>
      <dt>{WORKSPACE_COPY.ocr}</dt>
      <dd>
        {labels.ocrEngine} · {labels.ocrQuality}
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
}

export default RunOptions
