import { Download, Ellipsis, Plus, Sparkles, Trash2, Upload } from 'lucide-react'
import Button from '../../../shared/components/ui/Button'
import IconButton from '../../../shared/components/ui/IconButton'
import Tooltip from '../../../shared/components/ui/Tooltip'
import styles from '../KitPage.module.css'
import KitSection from './KitSection'

const TITLE = 'Buttons'

const ButtonsSection = () => (
  <KitSection title={TITLE}>
    <div className={styles.row}>
      <Button variant="primary" leadingIcon={<Plus />}>
        New translation
      </Button>
      <Button leadingIcon={<Upload />}>Upload</Button>
      <Button variant="ghost">Cancel</Button>
      <Button variant="inverse">Set up</Button>
    </div>
    <div className={styles.row}>
      <Button variant="ai" leadingIcon={<Sparkles />}>
        Create &amp; translate
      </Button>
      <Button variant="danger" leadingIcon={<Trash2 />}>
        Delete
      </Button>
      <Button variant="primary" loading>
        Uploading
      </Button>
      <Button variant="primary" disabled>
        Disabled
      </Button>
    </div>
    <div className={styles.row}>
      <Button variant="primary" size="sm">
        Small
      </Button>
      <Button variant="primary">Medium</Button>
      <Button variant="primary" size="lg">
        Large
      </Button>
    </div>
    <div className={styles.row}>
      <Tooltip content="Translate with AI">
        <IconButton variant="ai" label="Translate" icon={<Sparkles />} />
      </Tooltip>
      <Tooltip content="Download">
        <IconButton label="Download" icon={<Download />} />
      </Tooltip>
      <IconButton variant="ghost" label="More actions" icon={<Ellipsis />} />
      <IconButton variant="primary" label="New" icon={<Plus />} />
      <IconButton variant="inverse" size="sm" label="New" icon={<Plus />} />
    </div>
  </KitSection>
)

export default ButtonsSection
