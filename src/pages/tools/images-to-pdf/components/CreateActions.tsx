import { FileDown, Sparkles } from 'lucide-react'
import Button from '../../../../shared/components/ui/Button'
import InlineAlert from '../../../../shared/components/ui/InlineAlert'
import ToolProgress from '../../components/ToolProgress'
import { TOOL_RUN_COPY } from '../../constants/toolRunCopy'
import type { ToolRunState } from '../../hooks/useToolRun'
import { toolErrorMessage } from '../../utils/toolErrorMessage'
import { IMAGES_COPY } from '../constants/imagesCopy'
import styles from '../ImagesToPdfPage.module.css'

export type CreateActionsProps = {
  state: ToolRunState
  imageCount: number
  onCreate: (translate: boolean) => void
  onCancel: () => void
}

/** The two stacked actions, then the progress or what went wrong (image 9, right). */
const CreateActions = ({ state, imageCount, onCreate, onCancel }: CreateActionsProps) => {
  const isRunning = state.status === 'running'
  const canCreate = imageCount > 0
  return (
    <div className={styles.ctas}>
      <Button
        variant="primary"
        fullWidth
        leadingIcon={<FileDown />}
        disabled={!canCreate}
        loading={isRunning}
        onClick={() => onCreate(false)}
      >
        {IMAGES_COPY.create}
      </Button>
      <Button
        variant="ai"
        fullWidth
        leadingIcon={<Sparkles />}
        disabled={!canCreate || isRunning}
        onClick={() => onCreate(true)}
      >
        {IMAGES_COPY.createTranslate}
      </Button>
      {isRunning ? (
        <>
          <ToolProgress upload={state.upload} />
          <Button variant="ghost" fullWidth onClick={onCancel}>
            {TOOL_RUN_COPY.cancel}
          </Button>
        </>
      ) : null}
      {state.status === 'failed' ? (
        <InlineAlert error={state.error} tone="danger" title={TOOL_RUN_COPY.failed} failedAction={IMAGES_COPY.create}>
          {toolErrorMessage(state.error, imageCount)}
        </InlineAlert>
      ) : null}
      <p className={styles.muted}>{TOOL_RUN_COPY.privacy}</p>
    </div>
  )
}

export default CreateActions
