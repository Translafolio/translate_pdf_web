import { Download, ExternalLink, RotateCw, Square } from 'lucide-react'
import { useState } from 'react'
import Button from '../../../shared/components/ui/Button'
import ProgressRing from '../../../shared/components/ui/ProgressRing'
import StepProgress, { type ProgressStep } from '../../../shared/components/ui/StepProgress'
import Toast from '../../../shared/components/ui/Toast'
import ToastRegion from '../../../shared/components/ui/ToastRegion'
import { RUN_STEPS } from '../models/kitSamples'
import styles from '../KitPage.module.css'
import KitSection from './KitSection'

const TITLE = 'Progress and toasts'
const STEPS: ProgressStep[] = RUN_STEPS.map((step) => ({ ...step }))

const ProgressSection = () => {
  const [showRegion, setShowRegion] = useState(false)

  return (
    <KitSection title={TITLE}>
      <StepProgress steps={STEPS} />
      <div className={styles.row}>
        <ProgressRing value={0.45} label="Translating, 45%">
          45
        </ProgressRing>
        <ProgressRing value={0.8} label="Rendering, 80%" size={48} strokeWidth={5}>
          80%
        </ProgressRing>
      </div>
      <div className={styles.toastStack}>
        <Toast
          tone="progress"
          title="One Piece 1044.pdf"
          description="Translating · page 18 of 40"
          actions={
            <Button size="sm" variant="ghost" leadingIcon={<Square />}>
              Cancel
            </Button>
          }
        >
          <StepProgress steps={STEPS} />
        </Toast>
        <Toast
          tone="success"
          title="Product Launch Plan.pdf"
          description="Translated to Korean"
          onDismiss={() => {}}
          actions={
            <>
              <Button size="sm" variant="primary" leadingIcon={<ExternalLink />}>
                Open
              </Button>
              <Button size="sm" leadingIcon={<Download />}>
                Download
              </Button>
            </>
          }
        />
        <Toast
          tone="danger"
          title="Research Paper (scan).pdf"
          description="The server can't read scanned pages in this language."
          onDismiss={() => {}}
          actions={
            <Button size="sm" leadingIcon={<RotateCw />}>
              Retry with another engine
            </Button>
          }
        />
      </div>
      <Button onClick={() => setShowRegion((shown) => !shown)} aria-pressed={showRegion}>
        {showRegion ? 'Hide' : 'Show'} the bottom-right toast region
      </Button>
      {showRegion ? (
        <ToastRegion label="Notifications" announcement="Uploading Q2 Marketing Strategy.pdf">
          <Toast tone="progress" title="Q2 Marketing Strategy.pdf" description="Uploading · 62%" onDismiss={() => setShowRegion(false)} />
        </ToastRegion>
      ) : null}
    </KitSection>
  )
}

export default ProgressSection
