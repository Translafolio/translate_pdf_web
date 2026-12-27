import { RefreshCw } from 'lucide-react'
import { useState } from 'react'
import AdvancedDetails from '../../../shared/components/ui/AdvancedDetails'
import Button from '../../../shared/components/ui/Button'
import { useJobActions } from '../../../shared/hooks/useJobActions'
import type { PdfFile, Run } from '../../../shared/models/api'
import { errorMessage } from '../../../shared/utils/api/errorMessage'
import { requestDetails, type ErrorDetails } from '../../../shared/utils/errorDetails'
import { OVERVIEW_COPY } from '../constants/overviewCopy'
import { useTextEdits } from '../stores/useTextEdits'
import styles from '../DocumentOverviewPage.module.css'

export type UpdatePdfBarProps = { file: PdfFile; run: Run }

/** "3 pages edited · Update PDF": renders the edited pages again (PLAN.md §5.3). */
const UpdatePdfBar = ({ file, run }: UpdatePdfBarProps) => {
  const pendingPages = useTextEdits((state) => state.pendingPages)
  const saving = useTextEdits((state) => Object.values(state.saves).includes('saving'))
  const submitPages = useTextEdits((state) => state.submitPages)
  const { render } = useJobActions()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<{ message: string; details?: ErrorDetails } | null>(null)

  if (pendingPages.length === 0) return null

  const update = () => {
    const pages = pendingPages
    setBusy(true)
    setError(null)
    render(file, run, pages)
      .then(() => submitPages(pages))
      .catch((caught: unknown) => {
        setError({ message: `${OVERVIEW_COPY.updateFailed}. ${errorMessage(caught)}`, details: requestDetails(caught) })
      })
      .finally(() => setBusy(false))
  }

  return (
    <div className={styles.updateBar} role="region" aria-label={OVERVIEW_COPY.updatePdf}>
      <div className={styles.updateText} role="status">
        {error?.message ?? (run.rendering ? OVERVIEW_COPY.updating : OVERVIEW_COPY.pagesEdited(pendingPages.length))}
        {error ? (
          <AdvancedDetails details={error.details} failedAction={OVERVIEW_COPY.updatePdf} message={error.message} />
        ) : null}
      </div>
      <Button
        variant="primary"
        size="sm"
        leadingIcon={<RefreshCw />}
        loading={busy}
        disabled={saving || run.rendering}
        onClick={update}
      >
        {OVERVIEW_COPY.updatePdf}
      </Button>
    </div>
  )
}

export default UpdatePdfBar
