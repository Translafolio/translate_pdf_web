import type { ErrorDetails } from '../../../shared/utils/errorDetails'
import Button from '../../../shared/components/ui/Button'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import { errorMessage } from '../../../shared/utils/api/errorMessage'
import { WORKSPACE_COPY } from '../constants/workspaceCopy'

export type WorkspaceAlertsProps = {
  downloadDetails?: ErrorDetails
  downloadError: string | null
  /** Opening a PDF failed. */
  openError: unknown
  onRetryOpen: () => void
  /** Edited pages are rendering again, so the previous result shows. */
  rendering: boolean
}

/** Problems and notices above the canvas. */
const WorkspaceAlerts = ({
  downloadError,
  downloadDetails,
  openError,
  onRetryOpen,
  rendering,
}: WorkspaceAlertsProps) => (
  <>
    {downloadError ? (
      <InlineAlert tone="danger" details={downloadDetails} title={WORKSPACE_COPY.downloadFailed}>
        {downloadError}
      </InlineAlert>
    ) : null}
    {openError ? (
      <InlineAlert
        error={openError}
        tone="danger"
        title={WORKSPACE_COPY.openFailed}
        action={
          <Button size="sm" onClick={onRetryOpen}>
            {WORKSPACE_COPY.retry}
          </Button>
        }
      >
        {errorMessage(openError)}
      </InlineAlert>
    ) : null}
    {rendering ? <InlineAlert tone="info" title={WORKSPACE_COPY.rendering} /> : null}
  </>
)

export default WorkspaceAlerts
