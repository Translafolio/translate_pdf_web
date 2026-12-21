import { FileUp, RotateCw, Settings } from 'lucide-react'
import Button from '../../../shared/components/ui/Button'
import Card from '../../../shared/components/ui/Card'
import EmptyState from '../../../shared/components/ui/EmptyState'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import Skeleton from '../../../shared/components/ui/Skeleton'
import styles from '../KitPage.module.css'
import KitSection from './KitSection'

const TITLE = 'Feedback'

const FeedbackSection = () => (
  <KitSection title={TITLE}>
    <InlineAlert
      tone="danger"
      title="Couldn't load your documents."
      action={
        <Button size="sm" leadingIcon={<RotateCw />}>
          Try again
        </Button>
      }
    >
      Check your connection.
    </InlineAlert>
    <InlineAlert
      tone="warning"
      title="Choose your models first."
      action={
        <Button size="sm" leadingIcon={<Settings />}>
          Settings
        </Button>
      }
    >
      Translating needs at least a default model.
    </InlineAlert>
    <InlineAlert tone="info" title="This tool is a preview.">
      It isn't connected to the server yet.
    </InlineAlert>
    <InlineAlert tone="success" title="Translation finished." />
    <Card>
      <EmptyState
        icon={<FileUp />}
        title="No documents yet"
        description="Drop a PDF here to translate it while keeping its layout."
        action={<Button variant="primary">Upload a PDF</Button>}
      />
    </Card>
    <Card className={styles.skeletonCard} aria-busy="true">
      <Skeleton height={120} radius="var(--radius-sm)" />
      <Skeleton width="70%" />
      <Skeleton width="40%" height={12} />
    </Card>
  </KitSection>
)

export default FeedbackSection
