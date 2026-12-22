import Button from '../../../shared/components/ui/Button'
import Dialog from '../../../shared/components/ui/Dialog'
import { TOOL_RUN_COPY } from '../constants/toolRunCopy'
import type { DiscardGuard } from '../hooks/useDiscardGuard'

/** Confirms losing a result that was not downloaded, saved or translated. */
const DiscardDialog = ({ guard }: { guard: DiscardGuard }) => (
  <Dialog
    size="sm"
    open={guard.isAsking}
    onOpenChange={(open) => {
      if (!open) guard.keep()
    }}
    onClosed={guard.returnFocus}
    title={TOOL_RUN_COPY.discardTitle}
    description={TOOL_RUN_COPY.discardText}
    footer={
      <>
        <Button onClick={guard.keep}>{TOOL_RUN_COPY.discardKeep}</Button>
        <Button variant="danger" onClick={guard.discard}>
          {TOOL_RUN_COPY.discardConfirm}
        </Button>
      </>
    }
  >
    {null}
  </Dialog>
)

export default DiscardDialog
